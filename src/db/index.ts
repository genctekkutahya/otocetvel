import { attachDatabasePool } from '@vercel/functions';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

declare global {
  var _postgresPool: Pool | undefined;
  var _drizzleDb: NodePgDatabase<typeof schema> | undefined;
}

function resolveConnectionString(): string | undefined {
  return (
    process.env['DATABASE_URL_POOLED'] ||
    process.env['POSTGRES_URL'] ||
    process.env['DATABASE_URL']
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(resolveConnectionString() || process.env['SQL_HOST']);
}

export function createPool(): Pool {
  if (!global._postgresPool) {
    const connectionString = resolveConnectionString();
    global._postgresPool = new Pool(
      connectionString
        ? {
            connectionString,
            max: 5,
            connectionTimeoutMillis: 10000,
            idleTimeoutMillis: 20000,
          }
        : {
            host: process.env['SQL_HOST'],
            user: process.env['SQL_USER'],
            password: process.env['SQL_PASSWORD'],
            database: process.env['SQL_DB_NAME'],
            max: 5,
            connectionTimeoutMillis: 10000,
            idleTimeoutMillis: 20000,
          }
    );

    attachDatabasePool(global._postgresPool);

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (!global._drizzleDb) {
    global._drizzleDb = drizzle(createPool(), { schema });
  }
  return global._drizzleDb;
}
