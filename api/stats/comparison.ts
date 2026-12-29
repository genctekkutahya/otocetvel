import { ipAddress, metric } from '@vercel/functions';
import { CARS } from '../../src/data/cars.js';
import { getPublicVisitorSummary, recordComparisonPair } from '../../src/db/analytics.js';
import { isDatabaseConfigured } from '../../src/db/index.js';

const VALID_CAR_SLUGS = new Set(CARS.map((c) => c.slug));
const recentComparisons = new Map<string, number>();

function isComparisonThrottled(key: string): boolean {
  const now = Date.now();
  const last = recentComparisons.get(key);
  if (last && now - last < 2000) {
    return true;
  }
  recentComparisons.set(key, now);
  if (recentComparisons.size > 4000) {
    const cutoff = now - 60_000;
    for (const [k, ts] of recentComparisons) {
      if (ts < cutoff) recentComparisons.delete(k);
    }
  }
  return false;
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();
  if (!isDatabaseConfigured()) {
    metric('stats.comparison.recorded', 1, { outcome: 'unconfigured' });
    return Response.json({ configured: false }, { status: 503 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      carA?: unknown;
      carB?: unknown;
    } | null;

    const carASlug = typeof body?.carA === 'string' ? body.carA : '';
    const carBSlug = typeof body?.carB === 'string' ? body.carB : '';

    if (
      !VALID_CAR_SLUGS.has(carASlug) ||
      !VALID_CAR_SLUGS.has(carBSlug) ||
      carASlug === carBSlug
    ) {
      metric('stats.comparison.recorded', 1, { outcome: 'invalid' });
      return Response.json({ error: 'Geçersiz araç seçimi.' }, { status: 400 });
    }

    const clientIp = ipAddress(request) || 'unknown';
    const sortedPair = [carASlug, carBSlug].sort().join('|');
    if (!isComparisonThrottled(`${clientIp}:${sortedPair}`)) {
      await recordComparisonPair(carASlug, carBSlug);
      metric('stats.comparison.recorded', 1, { outcome: 'success' });
    } else {
      metric('stats.comparison.recorded', 1, { outcome: 'throttled' });
    }

    const summary = await getPublicVisitorSummary();
    return Response.json(summary, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    console.error('POST /api/stats/comparison error:', error);
    metric('stats.comparison.recorded', 1, { outcome: 'error' });
    return Response.json({ error: 'Karşılaştırma istatistiği kaydedilemedi.' }, { status: 500 });
  } finally {
    metric('stats.comparison.duration_ms', performance.now() - startedAt);
  }
}
