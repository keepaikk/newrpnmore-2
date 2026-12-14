import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import fs from 'fs';

import leadsRouter from './routes/leads.js';
import { commerceRouter } from './routes/commerce.js';
import { blogPublisherRouter } from './routes/blog-publisher.js';
import cmsRouter, { listPublishedBlogPosts } from './routes/cms.js';
import { requireAuth, requireAuthPage, loginHandler, logoutHandler } from './middleware/auth.js';
import { prisma } from './lib/prisma.js';
import { router as telegramRouter, registerWebhook } from './routes/telegram.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

/* Trust proxy so we get the real client IP behind Dokploy/nginx */
if (IS_PROD) app.set('trust proxy', 1);

/* ─── Gzip Compression ─── */
app.use(compression());

if (process.env.RPNMORE_COMMERCE_ENV === 'staging') {
  app.use((_req, res, next) => {
    res.set('X-Robots-Tag', 'noindex, nofollow');
    next();
  });
}

/* ─── Security Headers (Helmet) ─── */
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false, // needed for Google Fonts
}));

/* ─── CORS — restrict to production domain ─── */
const allowedOrigins = IS_PROD
  ? [process.env.APP_URL].filter(Boolean)
  : ['http://localhost:5173', 'http://localhost:3000'];
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    let sameOrigin = false;
    try {
      sameOrigin = new URL(origin).host === req.headers.host;
    } catch (_err) {
      sameOrigin = false;
    }
    if (sameOrigin || allowedOrigins.includes(origin)) {
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      if (req.method === 'OPTIONS') {
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        return res.sendStatus(204);
      }
      return next();
    }
  }
  next();
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

/* ─── Rate Limiting ───
   trust proxy is already set above, so req.ip returns the real client IP
   behind Dokploy/nginx. No custom keyGenerator needed. */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(generalLimiter);

// File upload setup
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit for images
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

const pdfUpload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit for PDFs
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only PDF and image files are allowed'));
  },
});

/* ─── Session Hardening ─── */
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  console.error('[FATAL] SESSION_SECRET environment variable is required');
  process.exit(1);
}

app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    name: 'rpnmore.sid',
    cookie: {
      httpOnly: true,
      secure: IS_PROD && process.env.SECURE_COOKIES !== 'false',
      sameSite: 'strict',
      maxAge: 1000 * 60 * 60 * 24, // 24 hours
    },
  })
);

// Auth routes
app.post('/api/auth/login', loginHandler);
app.post('/api/auth/logout', logoutHandler);

// Image upload endpoint (protected)
app.post('/api/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

// PDF upload endpoint (protected)
app.post('/api/upload-pdf', requireAuth, pdfUpload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

// Serve uploaded files statically
app.use('/uploads', express.static(uploadsDir));

// Leads API
app.use('/api/leads', leadsRouter);
app.use('/api/commerce', commerceRouter);

// Telegram bot webhook
app.use('/api/telegram', telegramRouter);

// Public hero image endpoint
app.get('/api/hero-images/:page', async (req, res) => {
  try {
    const item = await prisma.heroImage.findUnique({ where: { page: req.params.page } });
    res.json(item || null);
  } catch (err) {
    console.error('[HeroImages] Error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint (used by Dokploy / Docker / load balancers)
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch (err) {
    console.error('[Health] DB check failed:', err.message);
    res.status(503).json({ status: 'error', message: 'Database unavailable' });
  }
});

app.use('/api/publisher', blogPublisherRouter);
app.get('/api/blog/posts', listPublishedBlogPosts);

// CMS API — GET is public (frontend reads), POST/PUT/DELETE require admin auth
app.use('/api/cms', (req, res, next) => {
  if (req.method === 'GET') return next();
  return requireAuth(req, res, next);
}, cmsRouter);

// Admin dashboard static files
const adminPath = path.join(__dirname, '..', 'admin');

// Allow login page and all its assets (dashboard.css, dashboard.js) without auth
app.use('/admin', (req, res, next) => {
  // Strip leading slash for easier matching
  const rel = req.path.replace(/^\//, '');
  // login.html, dashboard.css, dashboard.js, favicons, etc. are public
  const isPublic = rel === 'login.html' || rel === 'login.js' || rel.startsWith('dashboard');
  if (isPublic) return next();
  return requireAuthPage(req, res, next);
}, express.static(adminPath, {
  // Prevent aggressive caching of admin assets during deploys
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.css') || filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  },
}));

// /admin (no trailing slash) redirects to dashboard (requires auth)
app.get('/admin', requireAuthPage, (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(path.join(adminPath, 'index.html'));
});

// Frontend static files (Vite build output)
const distPath = path.join(__dirname, '..', '..', 'dist');

if (fs.existsSync(distPath)) {
  /* Serve static assets with long-term caching (hashed filenames from Vite) */
  app.use('/assets', express.static(path.join(distPath, 'assets'), {
    maxAge: '1y',
    immutable: true,
  }));

  /* Serve other static files (favicons, images) with shorter cache */
  app.use(express.static(distPath, {
    maxAge: '1d',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }));

  /* Explicit homepage route */
  app.get('/', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  // Clean URL aliases for HTML pages
  const pageRoutes = [
    'cars',
    'real-estate',
    'digital-services',
    'blog',
    'about',
    'contact',
    'books',
    'our-works',
    'portfolio',
    'signup-ghana',
    'wealth-assets',
  ];
  for (const page of pageRoutes) {
    app.get(`/${page}`, (_req, res) => {
      res.sendFile(path.join(distPath, `${page}.html`));
    });
  }

  /* SPA fallback — catch-all for any unmatched route.
     IMPORTANT: must NOT catch /assets/* or static files.
     If express.static above didn't find the file, it calls next()
     and we end up here. We serve index.html for unknown paths
     (e.g. /blog/some-slug) so the SPA router can handle them. */
  app.get('*', (req, res) => {
    const p = req.path;
    if (
      p.startsWith('/api/') ||
      p.startsWith('/admin/') ||
      p.startsWith('/uploads/') ||
      p.startsWith('/assets/')
    ) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.json({ message: 'RPNMore API is running. Build the frontend to serve the website.' });
  });
}

/* ─── Global Error Handler — log full details, return message to client for debugging ─── */
app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message, err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : '');
  if (err.message?.includes('CORS')) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  // Return actual error message so admin dashboard can show useful feedback
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';
  res.status(status).json({ error: message });
});

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`RPNMore backend running on http://0.0.0.0:${PORT}`);
  await registerWebhook();
});
