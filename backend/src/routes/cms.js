import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

const router = Router();

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/* ─── Debug wrapper for write operations ─── */
function debugAsync(label, fn) {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (err) {
      console.error(`[CMS ${label}] ERROR:`, err.message);
      console.error(`[CMS ${label}] BODY:`, JSON.stringify(req.body).slice(0, 500));
      throw err;
    }
  };
}

/* ─── Sanitize incoming CMS payloads ─── */
function sanitizePayload(body, allowedFields) {
  const out = {};
  for (const key of allowedFields) {
    if (body[key] !== undefined) {
      let val = body[key];
      if (typeof val === 'string') {
        val = val.trim().substring(0, 5000);
        // Convert string booleans from <select> fields
        if (val === 'true') val = true;
        else if (val === 'false') val = false;
        // Convert rating to integer
        else if (key === 'rating' && /^\d+$/.test(val)) val = parseInt(val, 10);
      }
      out[key] = val;
    }
  }
  return out;
}

const BLOG_FIELDS = ['title','slug','category','author','date','excerpt','content','imageUrl','published'];
const CAR_FIELDS = ['title','imageUrl','year','engine','mileage','specs','price','currency','priceNote','shipping','status','featured'];
const PROP_FIELDS = ['title','imageUrl','location','size','roi','price','status','featured','badge'];
const TEST_FIELDS = ['name','role','text','rating','featured','projectUrl'];
const HERO_FIELDS = ['page','imageUrl','altText','active'];
const BOOK_FIELDS = ['title','author','description','coverImageUrl','pdfUrl','gumroadUrl','publishedYear','category','price','featured'];
const PORTFOLIO_FIELDS = ['title','description','imageUrl','tags','projectUrl','status','featured','active','sortOrder'];

// Blog Posts
function listBlogPosts({ includeAdminDrafts = false } = {}) {
  return asyncHandler(async (req, res) => {
    res.set('Cache-Control', 'private, no-store');
    const where = includeAdminDrafts && req.session?.authenticated ? {} : { published: true };
    const posts = await prisma.blogPost.findMany({ where, orderBy: { createdAt: 'desc' } });
    res.json(posts);
  });
}

export const listPublishedBlogPosts = listBlogPosts();
router.get('/blog-posts', listBlogPosts({ includeAdminDrafts: true }));

router.get('/blog-posts/:id', asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  const where = { id: req.params.id };
  if (!req.session?.authenticated) where.published = true;
  const post = await prisma.blogPost.findFirst({ where });
  if (!post) return res.status(404).json({ error: 'Not found' });
  res.json(post);
}));

router.post('/blog-posts', asyncHandler(debugAsync('POST blog-posts', async (req, res) => {
  const post = await prisma.blogPost.create({ data: sanitizePayload(req.body, BLOG_FIELDS) });
  res.json(post);
})));

router.put('/blog-posts/:id', asyncHandler(debugAsync('PUT blog-posts', async (req, res) => {
  const post = await prisma.blogPost.update({ where: { id: req.params.id }, data: sanitizePayload(req.body, BLOG_FIELDS) });
  res.json(post);
})));

router.delete('/blog-posts/:id', asyncHandler(debugAsync('DELETE blog-posts', async (req, res) => {
  await prisma.blogPost.delete({ where: { id: req.params.id } });
  res.json({ success: true });
})));

// Car Listings
router.get('/car-listings', asyncHandler(async (_req, res) => {
  const listings = await prisma.carListing.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(listings);
}));

router.get('/car-listings/:id', asyncHandler(async (req, res) => {
  const item = await prisma.carListing.findUnique({ where: { id: req.params.id } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
}));

router.post('/car-listings', asyncHandler(debugAsync('POST car-listings', async (req, res) => {
  const item = await prisma.carListing.create({ data: sanitizePayload(req.body, CAR_FIELDS) });
  res.json(item);
})));

router.put('/car-listings/:id', asyncHandler(debugAsync('PUT car-listings', async (req, res) => {
  const item = await prisma.carListing.update({ where: { id: req.params.id }, data: sanitizePayload(req.body, CAR_FIELDS) });
  res.json(item);
})));

router.delete('/car-listings/:id', asyncHandler(debugAsync('DELETE car-listings', async (req, res) => {
  await prisma.carListing.delete({ where: { id: req.params.id } });
  res.json({ success: true });
})));

// Property Listings
router.get('/property-listings', asyncHandler(async (_req, res) => {
  const listings = await prisma.propertyListing.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(listings);
}));

router.get('/property-listings/:id', asyncHandler(async (req, res) => {
  const item = await prisma.propertyListing.findUnique({ where: { id: req.params.id } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
}));

router.post('/property-listings', asyncHandler(debugAsync('POST property-listings', async (req, res) => {
  const item = await prisma.propertyListing.create({ data: sanitizePayload(req.body, PROP_FIELDS) });
  res.json(item);
})));

router.put('/property-listings/:id', asyncHandler(debugAsync('PUT property-listings', async (req, res) => {
  const item = await prisma.propertyListing.update({ where: { id: req.params.id }, data: sanitizePayload(req.body, PROP_FIELDS) });
  res.json(item);
})));

router.delete('/property-listings/:id', asyncHandler(debugAsync('DELETE property-listings', async (req, res) => {
  await prisma.propertyListing.delete({ where: { id: req.params.id } });
  res.json({ success: true });
})));

// Testimonials
router.get('/testimonials', asyncHandler(async (_req, res) => {
  const items = await prisma.testimonial.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(items);
}));

router.get('/testimonials/:id', asyncHandler(async (req, res) => {
  const item = await prisma.testimonial.findUnique({ where: { id: req.params.id } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
}));

router.post('/testimonials', asyncHandler(debugAsync('POST testimonials', async (req, res) => {
  const item = await prisma.testimonial.create({ data: sanitizePayload(req.body, TEST_FIELDS) });
  res.json(item);
})));

router.put('/testimonials/:id', asyncHandler(debugAsync('PUT testimonials', async (req, res) => {
  const item = await prisma.testimonial.update({ where: { id: req.params.id }, data: sanitizePayload(req.body, TEST_FIELDS) });
  res.json(item);
})));

router.delete('/testimonials/:id', asyncHandler(debugAsync('DELETE testimonials', async (req, res) => {
  await prisma.testimonial.delete({ where: { id: req.params.id } });
  res.json({ success: true });
})));

// Hero Images
router.get('/hero-images', asyncHandler(async (_req, res) => {
  const items = await prisma.heroImage.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(items);
}));

router.get('/hero-images/:id', asyncHandler(async (req, res) => {
  const item = await prisma.heroImage.findUnique({ where: { id: req.params.id } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
}));

router.post('/hero-images', asyncHandler(debugAsync('POST hero-images', async (req, res) => {
  const { page, ...rest } = sanitizePayload(req.body, HERO_FIELDS);
  const item = await prisma.heroImage.upsert({
    where: { page },
    update: rest,
    create: sanitizePayload(req.body, HERO_FIELDS),
  });
  res.json(item);
})));

router.put('/hero-images/:id', asyncHandler(debugAsync('PUT hero-images', async (req, res) => {
  const item = await prisma.heroImage.update({ where: { id: req.params.id }, data: sanitizePayload(req.body, HERO_FIELDS) });
  res.json(item);
})));

router.delete('/hero-images/:id', asyncHandler(debugAsync('DELETE hero-images', async (req, res) => {
  await prisma.heroImage.delete({ where: { id: req.params.id } });
  res.json({ success: true });
})));

// Books
router.get('/books', asyncHandler(async (_req, res) => {
  const items = await prisma.book.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(items);
}));

router.get('/books/:id', asyncHandler(async (req, res) => {
  const item = await prisma.book.findUnique({ where: { id: req.params.id } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
}));

router.post('/books', asyncHandler(debugAsync('POST books', async (req, res) => {
  const item = await prisma.book.create({ data: sanitizePayload(req.body, BOOK_FIELDS) });
  res.json(item);
})));

router.put('/books/:id', asyncHandler(debugAsync('PUT books', async (req, res) => {
  const item = await prisma.book.update({ where: { id: req.params.id }, data: sanitizePayload(req.body, BOOK_FIELDS) });
  res.json(item);
})));

router.delete('/books/:id', asyncHandler(debugAsync('DELETE books', async (req, res) => {
  await prisma.book.delete({ where: { id: req.params.id } });
  res.json({ success: true });
})));

// Site Assets
const ASSET_FIELDS = ['key','title','imageUrl','altText','caption','active'];

router.get('/site-assets', asyncHandler(async (_req, res) => {
  const items = await prisma.siteAsset.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(items);
}));

router.get('/site-assets/:id', asyncHandler(async (req, res) => {
  const item = await prisma.siteAsset.findUnique({ where: { id: req.params.id } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
}));

router.post('/site-assets', asyncHandler(debugAsync('POST site-assets', async (req, res) => {
  const item = await prisma.siteAsset.create({ data: sanitizePayload(req.body, ASSET_FIELDS) });
  res.json(item);
})));

router.put('/site-assets/:id', asyncHandler(debugAsync('PUT site-assets', async (req, res) => {
  const item = await prisma.siteAsset.update({ where: { id: req.params.id }, data: sanitizePayload(req.body, ASSET_FIELDS) });
  res.json(item);
})));

router.delete('/site-assets/:id', asyncHandler(debugAsync('DELETE site-assets', async (req, res) => {
  await prisma.siteAsset.delete({ where: { id: req.params.id } });
  res.json({ success: true });
})));

// Portfolio Projects
router.get('/portfolio-projects', asyncHandler(async (_req, res) => {
  const items = await prisma.portfolioProject.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] });
  res.json(items);
}));

router.get('/portfolio-projects/:id', asyncHandler(async (req, res) => {
  const item = await prisma.portfolioProject.findUnique({ where: { id: req.params.id } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
}));

router.post('/portfolio-projects', asyncHandler(debugAsync('POST portfolio-projects', async (req, res) => {
  const item = await prisma.portfolioProject.create({ data: sanitizePayload(req.body, PORTFOLIO_FIELDS) });
  res.json(item);
})));

router.put('/portfolio-projects/:id', asyncHandler(debugAsync('PUT portfolio-projects', async (req, res) => {
  const item = await prisma.portfolioProject.update({ where: { id: req.params.id }, data: sanitizePayload(req.body, PORTFOLIO_FIELDS) });
  res.json(item);
})));

router.delete('/portfolio-projects/:id', asyncHandler(debugAsync('DELETE portfolio-projects', async (req, res) => {
  await prisma.portfolioProject.delete({ where: { id: req.params.id } });
  res.json({ success: true });
})));

export default router;
