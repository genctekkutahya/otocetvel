import crypto from 'node:crypto';
import { desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  comparisonStats,
  dailyVisitorKeys,
  dailyVisits,
  users,
  visitorSessions,
} from './schema.ts';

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
      .limit(3);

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
