import { createHash, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const blogPublisherRouter = Router();

const fields = { title: 180, content: 5000, slug: 100, category: 80, excerpt: 400 };
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const digest = (value) => createHash('sha256').update(value).digest();

blogPublisherRouter.post('/blog-posts', async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const configuredToken = process.env.BLOG_PUBLISHER_TOKEN;
  if (!configuredToken || !/^\S{32,}$/.test(configuredToken)) {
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
  const optionalFields = new Set(['slug', 'category', 'excerpt']);
  for (const [key, maxLength] of Object.entries(fields)) {
    if (body[key] === undefined && optionalFields.has(key)) continue;
    const value = typeof body[key] === 'string' ? body[key].trim() : '';
    if (!value || value.length > maxLength) {
      return res.status(400).json({ error: `${key} must contain 1–${maxLength} characters` });
    }
    data[key] = value;
  }
  if (data.slug === undefined) {
    const titleSlug = data.title.toLowerCase().normalize('NFKD').replace(/\p{Mark}/gu, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    data.slug = titleSlug.slice(0, 100).replace(/-+$/g, '') || `post-${digest(data.title).toString('hex').slice(0, 24)}`;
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
  if (body.status !== undefined && !['draft', 'published'].includes(body.status)) {
    return res.status(400).json({ error: 'status must be draft or published' });
  }
  const published = body.status === undefined ? body.published ?? false : body.status === 'published';
  if (body.published !== undefined && body.published !== published) {
    return res.status(400).json({ error: 'status and published must agree' });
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
  data.category ??= 'General';
  data.excerpt ??= data.content.replace(/\s+/g, ' ').slice(0, 400);
  data.published = published;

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
