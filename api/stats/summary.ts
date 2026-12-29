import { metric } from '@vercel/functions';
import { getPublicVisitorSummary } from '../../src/db/analytics.js';
import { isDatabaseConfigured } from '../../src/db/index.js';

export async function GET(): Promise<Response> {
  const startedAt = performance.now();
  if (!isDatabaseConfigured()) {
    metric('stats.summary.requests', 1, { outcome: 'unconfigured' });
    return Response.json({ configured: false }, { status: 503 });
  }

  try {
    const summary = await getPublicVisitorSummary();
    metric('stats.summary.requests', 1, { outcome: 'success' });
    return Response.json(summary, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    console.error('GET /api/stats/summary error:', error);
    metric('stats.summary.requests', 1, { outcome: 'error' });
    return Response.json(
      { error: 'Ziyaretçi istatistikleri şu anda yüklenemiyor.' },
      { status: 500 }
    );
  } finally {
    metric('stats.summary.duration_ms', performance.now() - startedAt);
  }
}
