import { ipAddress, metric } from '@vercel/functions';
import { getAdminVisitorAnalytics } from '../../src/db/analytics.js';
import { isDatabaseConfigured } from '../../src/db/index.js';
import { authorizeAdminRequest } from '../../src/lib/admin-auth.js';

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now();
  if (!isDatabaseConfigured()) {
    metric('stats.admin.requests', 1, { outcome: 'unconfigured' });
    return Response.json({ configured: false }, { status: 503 });
  }

  try {
    const clientIp = ipAddress(request) || 'unknown';
    const authResult = await authorizeAdminRequest(
      {
        authorization: request.headers.get('authorization'),
        adminKey: request.headers.get('x-admin-key'),
      },
      clientIp
    );

    if (!authResult.ok) {
      metric('stats.admin.requests', 1, { outcome: 'unauthorized' });
      return Response.json({ error: authResult.error }, { status: authResult.status });
    }

    const analytics = await getAdminVisitorAnalytics();
    metric('stats.admin.requests', 1, { outcome: 'success', method: authResult.method });
    return Response.json(analytics, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    console.error('GET /api/admin/stats error:', error);
    metric('stats.admin.requests', 1, { outcome: 'error' });
    return Response.json({ error: 'Yönetici istatistikleri alınamadı.' }, { status: 500 });
  } finally {
    metric('stats.admin.duration_ms', performance.now() - startedAt);
  }
}
