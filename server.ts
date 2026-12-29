import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { CARS } from './src/data/cars.ts';
import {
  getAdminVisitorAnalytics,
  getOrCreateUser,
  getPublicVisitorSummary,
  recordComparisonPair,
  recordPageVisit,
} from './src/db/analytics.ts';
import { isDatabaseConfigured } from './src/db/index.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';

const PORT = Number(process.env['PORT']) || 3000;
const IS_PROD = process.env['NODE_ENV'] === 'production';
const VALID_CAR_SLUGS = new Set(CARS.map((c) => c.slug));
const VISITOR_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;
const OWNER_ADMIN_EMAIL = (process.env['ADMIN_EMAIL'] || 'genctekkutahya@gmail.com').toLowerCase();

// Simple bounded in-memory throttle for visit/comparison pings (prevents accidental double-fire bursts)
const recentPings = new Map<string, number>();
function shouldThrottle(key: string, windowMs: number): boolean {
  const now = Date.now();
  const last = recentPings.get(key);
  if (last && now - last < windowMs) {
    return true;
  }
  recentPings.set(key, now);
  if (recentPings.size > 5000) {
    const cutoff = now - 60_000;
    for (const [k, ts] of recentPings) {
      if (ts < cutoff) recentPings.delete(k);
    }
  }
  return false;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  // Public summary: aggregate visitor counts & top compared pairs (no PII)
  app.get('/api/stats/summary', async (_req, res) => {
    if (!isDatabaseConfigured()) {
      res.status(503).json({ configured: false });
      return;
    }
    try {
      const summary = await getPublicVisitorSummary();
      res.json(summary);
    } catch (error: unknown) {
      console.error('GET /api/stats/summary error:', error);
      res.status(500).json({ error: 'Ziyaretçi istatistikleri şu anda yüklenemiyor.' });
    }
  });

  // Public visit ping: records unique visitor & daily pageview atomically
  app.post('/api/stats/visit', async (req, res) => {
    if (!isDatabaseConfigured()) {
      res.status(503).json({ configured: false });
      return;
    }
    try {
      const rawVisitorId =
        typeof req.body?.visitorId === 'string' && VISITOR_ID_PATTERN.test(req.body.visitorId)
          ? req.body.visitorId
          : null;

      if (!rawVisitorId) {
        res.status(400).json({ error: 'Geçersiz ziyaretçi kimliği.' });
        return;
      }

      const carASlug =
        typeof req.body?.carA === 'string' && VALID_CAR_SLUGS.has(req.body.carA)
          ? req.body.carA
          : null;
      const carBSlug =
        typeof req.body?.carB === 'string' && VALID_CAR_SLUGS.has(req.body.carB)
          ? req.body.carB
          : null;

      // Throttle rapid React StrictMode / reload bursts within 4 seconds per visitorId
      if (shouldThrottle(`visit:${rawVisitorId}`, 4000)) {
        const summary = await getPublicVisitorSummary();
        res.json(summary);
        return;
      }

      if (carASlug && carBSlug && carASlug !== carBSlug) {
        await recordComparisonPair(carASlug, carBSlug);
      }
      const summary = await recordPageVisit(rawVisitorId);

      res.json(summary);
    } catch (error: unknown) {
      console.error('POST /api/stats/visit error:', error);
      res.status(500).json({ error: 'Ziyaret kaydı işlenemedi.' });
    }
  });

  // Public comparison pair counter (strictly validated against known vehicle slugs)
  app.post('/api/stats/comparison', async (req, res) => {
    if (!isDatabaseConfigured()) {
      res.status(503).json({ configured: false });
      return;
    }
    try {
      const carASlug = typeof req.body?.carA === 'string' ? req.body.carA : '';
      const carBSlug = typeof req.body?.carB === 'string' ? req.body.carB : '';

      if (!VALID_CAR_SLUGS.has(carASlug) || !VALID_CAR_SLUGS.has(carBSlug) || carASlug === carBSlug) {
        res.status(400).json({ error: 'Geçersiz araç seçimi.' });
        return;
      }

      const clientKey = req.ip || 'unknown';
      const sortedPair = [carASlug, carBSlug].sort().join('|');
      if (!shouldThrottle(`cmp:${clientKey}:${sortedPair}`, 2000)) {
        await recordComparisonPair(carASlug, carBSlug);
      }
      const summary = await getPublicVisitorSummary();
      res.json(summary);
    } catch (error: unknown) {
      console.error('POST /api/stats/comparison error:', error);
      res.status(500).json({ error: 'Karşılaştırma istatistiği kaydedilemedi.' });
    }
  });

  // Protected Admin Analytics Endpoint (Firebase ID Token + Verified Owner Email Check)
  app.get('/api/admin/stats', requireAuth, async (req: AuthRequest, res) => {
    if (!isDatabaseConfigured()) {
      res.status(503).json({ configured: false });
      return;
    }
    try {
      const uid = req.user!.uid;
      const email = (req.user!.email ?? '').toLowerCase();
      const emailVerified = req.user!.email_verified === true;
      await getOrCreateUser(uid, email);

      if (!email || !emailVerified || email !== OWNER_ADMIN_EMAIL) {
        res.status(403).json({ error: 'Bu panele yalnızca site yöneticisi erişebilir.' });
        return;
      }

      const analytics = await getAdminVisitorAnalytics();
      res.json(analytics);
    } catch (error: unknown) {
      console.error('GET /api/admin/stats error:', error);
      res.status(500).json({ error: 'Yönetici istatistikleri alınamadı.' });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OtoCetvel server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start OtoCetvel server:', err);
  process.exit(1);
});
