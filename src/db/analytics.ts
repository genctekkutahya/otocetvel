import crypto from 'node:crypto';
import { desc, eq, sql } from 'drizzle-orm';
import { getDb } from './index.js';
import {
  comparisonStats,
  dailyVisitorKeys,
  dailyVisits,
  users,
  visitorSessions,
} from './schema.js';

export interface PublicVisitorSummary {
  totalUniqueVisitors: number;
  totalPageViews: number;
  todayUniqueVisitors: number;
  todayPageViews: number;
  todayDate: string;
  topComparisons: Array<{
    carASlug: string;
    carBSlug: string;
    count: number;
  }>;
}

export interface AdminVisitorAnalytics extends PublicVisitorSummary {
  dailyHistory: Array<{
    date: string;
    uniqueVisitors: number;
    pageViews: number;
  }>;
}

let schemaReadyPromise: Promise<void> | null = null;

/**
 * Ensures analytics tables and indexes exist (idempotent, runs once per warm runtime instance).
 */
export async function ensureAnalyticsSchema(): Promise<void> {
  if (!schemaReadyPromise) {
    const db = getDb();
    schemaReadyPromise = (async () => {
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          uid TEXT NOT NULL UNIQUE,
          email TEXT NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS visitor_sessions (
          id SERIAL PRIMARY KEY,
          visitor_hash TEXT NOT NULL UNIQUE,
          first_visit_at TIMESTAMP NOT NULL DEFAULT NOW(),
          last_visit_at TIMESTAMP NOT NULL DEFAULT NOW(),
          visit_count INTEGER NOT NULL DEFAULT 1
        )
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS daily_visits (
          date TEXT PRIMARY KEY,
          page_views INTEGER NOT NULL DEFAULT 0,
          unique_visitors INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS daily_visitor_keys (
          id SERIAL PRIMARY KEY,
          date TEXT NOT NULL,
          visitor_hash TEXT NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
      `);
      await db.execute(sql`
        CREATE UNIQUE INDEX IF NOT EXISTS daily_visitor_keys_date_hash_idx
        ON daily_visitor_keys (date, visitor_hash)
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS comparison_stats (
          pair_key TEXT PRIMARY KEY,
          car_a_slug TEXT NOT NULL,
          car_b_slug TEXT NOT NULL,
          count INTEGER NOT NULL DEFAULT 0,
          last_compared_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
      `);
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

/**
 * Formats current date as YYYY-MM-DD in Europe/Istanbul timezone for Turkish daily buckets.
 */
export function getIstanbulDateKey(now = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

/**
 * Produces a canonical sorted key for a pair of vehicle slugs so A vs B and B vs A merge cleanly.
 */
export function buildComparisonPairKey(slugA: string, slugB: string): {
  pairKey: string;
  carASlug: string;
  carBSlug: string;
} {
  const [first, second] = [slugA, slugB].sort((a, b) => a.localeCompare(b));
  return {
    pairKey: `${first}|${second}`,
    carASlug: first,
    carBSlug: second,
  };
}

/**
 * Hashes visitor identifiers with SHA-256 so raw client IDs are never persisted directly.
 */
export function hashVisitorId(rawVisitorId: string): string {
  return crypto.createHash('sha256').update(`otocetvel:v1:${rawVisitorId}`).digest('hex');
}

export async function getOrCreateUser(uid: string, email: string) {
  await ensureAnalyticsSchema();
  const db = getDb();
  try {
    const result = await db
      .insert(users)
      .values({ uid, email })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Kullanıcı kaydı güncellenemedi.', { cause: error });
  }
}

export async function recordPageVisit(rawVisitorId: string): Promise<PublicVisitorSummary> {
  await ensureAnalyticsSchema();
  const db = getDb();
  const visitorHash = hashVisitorId(rawVisitorId);
  const today = getIstanbulDateKey();

  try {
    // 1. Atomic upsert for lifetime visitor session
    await db
      .insert(visitorSessions)
      .values({
        visitorHash,
        visitCount: 1,
      })
      .onConflictDoUpdate({
        target: visitorSessions.visitorHash,
        set: {
          visitCount: sql`${visitorSessions.visitCount} + 1`,
          lastVisitAt: new Date(),
        },
      });

    // 2. Record daily unique visitor key (doNothing if already counted today)
    const insertedDailyKey = await db
      .insert(dailyVisitorKeys)
      .values({
        date: today,
        visitorHash,
      })
      .onConflictDoNothing({
        target: [dailyVisitorKeys.date, dailyVisitorKeys.visitorHash],
      })
      .returning({ id: dailyVisitorKeys.id });

    const uniqueIncrement = insertedDailyKey.length > 0 ? 1 : 0;

    // 3. Atomic upsert for daily aggregate counters
    await db
      .insert(dailyVisits)
      .values({
        date: today,
        pageViews: 1,
        uniqueVisitors: uniqueIncrement,
      })
      .onConflictDoUpdate({
        target: dailyVisits.date,
        set: {
          pageViews: sql`${dailyVisits.pageViews} + 1`,
          uniqueVisitors: sql`${dailyVisits.uniqueVisitors} + ${uniqueIncrement}`,
          updatedAt: new Date(),
        },
      });

    return await getPublicVisitorSummary();
  } catch (error) {
    console.error('Failed to record page visit:', error);
    throw new Error('Ziyaret kaydı işlenemedi.', { cause: error });
  }
}

export async function recordComparisonPair(slugA: string, slugB: string): Promise<void> {
  if (slugA === slugB) return;
  await ensureAnalyticsSchema();
  const db = getDb();
  const { pairKey, carASlug, carBSlug } = buildComparisonPairKey(slugA, slugB);

  try {
    await db
      .insert(comparisonStats)
      .values({
        pairKey,
        carASlug,
        carBSlug,
        count: 1,
      })
      .onConflictDoUpdate({
        target: comparisonStats.pairKey,
        set: {
          count: sql`${comparisonStats.count} + 1`,
          lastComparedAt: new Date(),
        },
      });
  } catch (error) {
    console.error('Failed to record comparison pair:', error);
    throw new Error('Karşılaştırma istatistiği kaydedilemedi.', { cause: error });
  }
}

export async function getPublicVisitorSummary(): Promise<PublicVisitorSummary> {
  await ensureAnalyticsSchema();
  const db = getDb();
  const today = getIstanbulDateKey();

  try {
    const [totalVisitorsRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(visitorSessions);

    const [totalViewsRow] = await db
      .select({ total: sql<number>`coalesce(sum(${dailyVisits.pageViews}), 0)::int` })
      .from(dailyVisits);

    const [todayRow] = await db
      .select({
        pageViews: dailyVisits.pageViews,
        uniqueVisitors: dailyVisits.uniqueVisitors,
      })
      .from(dailyVisits)
      .where(eq(dailyVisits.date, today));

    const topPairs = await db
      .select({
        carASlug: comparisonStats.carASlug,
        carBSlug: comparisonStats.carBSlug,
        count: comparisonStats.count,
      })
      .from(comparisonStats)
      .orderBy(desc(comparisonStats.count))
      .limit(5);

    return {
      totalUniqueVisitors: totalVisitorsRow?.count ?? 0,
      totalPageViews: totalViewsRow?.total ?? 0,
      todayUniqueVisitors: todayRow?.uniqueVisitors ?? 0,
      todayPageViews: todayRow?.pageViews ?? 0,
      todayDate: today,
      topComparisons: topPairs,
    };
  } catch (error) {
    console.error('Failed to load visitor summary:', error);
    throw new Error('Ziyaretçi istatistikleri alınamadı.', { cause: error });
  }
}

export async function getAdminVisitorAnalytics(): Promise<AdminVisitorAnalytics> {
  await ensureAnalyticsSchema();
  const db = getDb();
  try {
    const summary = await getPublicVisitorSummary();
    const recentDays = await db
      .select({
        date: dailyVisits.date,
        uniqueVisitors: dailyVisits.uniqueVisitors,
        pageViews: dailyVisits.pageViews,
      })
      .from(dailyVisits)
      .orderBy(desc(dailyVisits.date))
      .limit(14);

    return {
      ...summary,
      dailyHistory: recentDays.reverse(),
    };
  } catch (error) {
    console.error('Failed to load admin analytics:', error);
    throw new Error('Detaylı istatistikler alınamadı.', { cause: error });
  }
}
