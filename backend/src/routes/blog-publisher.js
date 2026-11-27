import { createHash, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const blogPublisherRouter = Router();

const requiredFields = { title: 180, slug: 100, category: 80, excerpt: 400, content: 5000 };
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const digest = (value) => createHash('sha256').update(value).digest();

blogPublisherRouter.post('/blog-posts', async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const configuredToken = process.env.BLOG_PUBLISHER_TOKEN;
  if (!configuredToken || configuredToken.length < 32) {
    return res.status(503).json({ error: 'Blog publishing is not configured' });
  }
  const token = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '')?.[1];
  if (!token || !timingSafeEqual(digest(token), digest(configuredToken))) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (!req.is('application/json')) {
    return res.status(415).json({ error: 'Use application/json' });
  }

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Send a JSON object' });
  }
  const data = {};
  for (const [key, maxLength] of Object.entries(requiredFields)) {
    const value = typeof body[key] === 'string' ? body[key].trim() : '';
    if (!value || value.length > maxLength) {
      return res.status(400).json({ error: `${key} must contain 1–${maxLength} characters` });
    }
    data[key] = value;
  }
  if (!slugPattern.test(data.slug)) {
    return res.status(400).json({ error: 'Use lowercase letters, numbers, and single hyphens in slug' });
  }
  if (body.author !== undefined && (typeof body.author !== 'string' || !body.author.trim() || body.author.trim().length > 100)) {
    return res.status(400).json({ error: 'author must contain 1–100 characters' });
  }
  if (body.published !== undefined && typeof body.published !== 'boolean') {
    return res.status(400).json({ error: 'published must be true or false' });
  }
  if (body.imageUrl !== undefined) {
    const url = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    const parsed = url.length <= 2048 && URL.canParse(url) ? new URL(url) : null;
    if (!parsed || parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return res.status(400).json({ error: 'imageUrl must be an absolute HTTPS URL' });
    }
    data.imageUrl = parsed.href;
  }
  data.author = body.author?.trim() ?? 'RPNMore Team';
  data.date = new Date().toISOString().slice(0, 10);
  data.published = body.published ?? false;

  try {
    const post = await prisma.blogPost.create({ data });
    const path = post.published ? `/blog.html#post-${encodeURIComponent(post.slug)}` : null;
    return res.status(201).json({ id: post.id, slug: post.slug, published: post.published, path });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'A post with this slug already exists' });
    }
    return next(err);
  }
});
