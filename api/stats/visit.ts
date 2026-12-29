import { metric } from '@vercel/functions';
import { CARS } from '../../src/data/cars.js';
import {
  getPublicVisitorSummary,
  recordComparisonPair,
  recordPageVisit,
} from '../../src/db/analytics.js';
import { isDatabaseConfigured } from '../../src/db/index.js';

const VALID_CAR_SLUGS = new Set(CARS.map((c) => c.slug));
const VISITOR_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;

const recentVisits = new Map<string, number>();

function isVisitThrottled(visitorId: string): boolean {
  const now = Date.now();
  const last = recentVisits.get(visitorId);
  if (last && now - last < 4000) {
    return true;
  }
  recentVisits.set(visitorId, now);
  if (recentVisits.size > 4000) {
    const cutoff = now - 60_000;
    for (const [k, ts] of recentVisits) {
      if (ts < cutoff) recentVisits.delete(k);
    }
  }
  return false;
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();
  if (!isDatabaseConfigured()) {
    metric('stats.visit.recorded', 1, { outcome: 'unconfigured' });
    return Response.json({ configured: false }, { status: 503 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      visitorId?: unknown;
      carA?: unknown;
      carB?: unknown;
    } | null;

    const rawVisitorId =
      typeof body?.visitorId === 'string' && VISITOR_ID_PATTERN.test(body.visitorId)
        ? body.visitorId
        : null;

    if (!rawVisitorId) {
      metric('stats.visit.recorded', 1, { outcome: 'invalid' });
      return Response.json({ error: 'Geçersiz ziyaretçi kimliği.' }, { status: 400 });
    }

    const carASlug =
      typeof body?.carA === 'string' && VALID_CAR_SLUGS.has(body.carA) ? body.carA : null;
    const carBSlug =
      typeof body?.carB === 'string' && VALID_CAR_SLUGS.has(body.carB) ? body.carB : null;

    if (isVisitThrottled(rawVisitorId)) {
      const summary = await getPublicVisitorSummary();
      metric('stats.visit.recorded', 1, { outcome: 'throttled' });
      return Response.json(summary, {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    if (carASlug && carBSlug && carASlug !== carBSlug) {
      await recordComparisonPair(carASlug, carBSlug);
    }
    const summary = await recordPageVisit(rawVisitorId);
    metric('stats.visit.recorded', 1, { outcome: 'success' });

    return Response.json(summary, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    console.error('POST /api/stats/visit error:', error);
    metric('stats.visit.recorded', 1, { outcome: 'error' });
    return Response.json({ error: 'Ziyaret kaydı işlenemedi.' }, { status: 500 });
  } finally {
    metric('stats.visit.duration_ms', performance.now() - startedAt);
  }
}
