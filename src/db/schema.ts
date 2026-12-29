import { integer, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const visitorSessions = pgTable('visitor_sessions', {
  id: serial('id').primaryKey(),
  visitorHash: text('visitor_hash').notNull().unique(),
  firstVisitAt: timestamp('first_visit_at').defaultNow().notNull(),
  lastVisitAt: timestamp('last_visit_at').defaultNow().notNull(),
  visitCount: integer('visit_count').notNull().default(1),
});

export const dailyVisits = pgTable('daily_visits', {
  date: text('date').primaryKey(), // YYYY-MM-DD (Europe/Istanbul)
  pageViews: integer('page_views').notNull().default(0),
  uniqueVisitors: integer('unique_visitors').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const dailyVisitorKeys = pgTable(
  'daily_visitor_keys',
  {
    id: serial('id').primaryKey(),
    date: text('date').notNull(),
    visitorHash: text('visitor_hash').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('daily_visitor_keys_date_hash_idx').on(table.date, table.visitorHash)]
);

export const comparisonStats = pgTable('comparison_stats', {
  pairKey: text('pair_key').primaryKey(), // Canonical sorted "slugA|slugB"
  carASlug: text('car_a_slug').notNull(),
  carBSlug: text('car_b_slug').notNull(),
  count: integer('count').notNull().default(0),
  lastComparedAt: timestamp('last_compared_at').defaultNow().notNull(),
});
