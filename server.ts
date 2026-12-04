import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import fs from 'node:fs';
import path from 'node:path';
import { initDatabase } from './server/db.ts';
import { seedInitialData } from './server/seed.ts';
import { verifyCsrfProtection } from './server/security.ts';
import { publicRouter } from './server/routes/public.ts';
import { visitorAuthRouter } from './server/routes/visitorAuth.ts';
import { ownerRouter } from './server/routes/owner.ts';

async function startServer() {
  initDatabase();
  seedInitialData();

  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers (avoid X-Frame-Options so preview iframe works cleanly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));

  // CSRF check on state-changing API requests
  app.use('/api', (req, res, next) => {
    if (!verifyCsrfProtection(req)) {
      res.status(403).json({ error: 'Cross-site request verification failed.' });
      return;
    }
    next();
  });

  // Safe static uploads route with path confinement
  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.get('/uploads/:filename', (req, res) => {
    const safeName = path.basename(String(req.params.filename || ''));
    const resolved = path.resolve(uploadsDir, safeName);
    if (!resolved.startsWith(uploadsDir + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // API & SEO routes
  app.use(publicRouter);
  app.use(visitorAuthRouter);
  app.use(ownerRouter);

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aryan Dangi Official Digital Portfolio running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
