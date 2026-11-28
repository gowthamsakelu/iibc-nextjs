import { Pool, PoolClient, QueryResultRow } from '@neondatabase/serverless';
import { ensureSchema } from '@/db/schema';
import { seedDatabaseIfEmpty } from '@/db/seed';

declare global {
  var __neonPool: Pool | undefined;
  var __dbInitPromise: Promise<void> | undefined;
}

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL environment variable is not set. Please configure your Neon PostgreSQL connection string.');
  }
  return url;
}

export function getPool(): Pool {
  if (!globalThis.__neonPool) {
    globalThis.__neonPool = new Pool({
      connectionString: getDatabaseUrl(),
    });
  }
  return globalThis.__neonPool;
}

export async function ensureDbReady(): Promise<void> {
  if (!globalThis.__dbInitPromise) {
    globalThis.__dbInitPromise = (async () => {
      const pool = getPool();
      await ensureSchema(pool);
      await seedDatabaseIfEmpty(pool);
    })().catch((err) => {
      globalThis.__dbInitPromise = undefined;
      throw err;
    });
  }
  return globalThis.__dbInitPromise;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params: unknown[] = [],
  skipInit = false
): Promise<T[]> {
  if (!skipInit) {
    await ensureDbReady();
  }
  const pool = getPool();
  const res = await pool.query<T>(sql, params);
  return res.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params: unknown[] = [],
  skipInit = false
): Promise<T | null> {
  const rows = await query<T>(sql, params, skipInit);
  return rows[0] ?? null;
}

export async function execute(
  sql: string,
  params: unknown[] = [],
  skipInit = false
): Promise<number> {
  if (!skipInit) {
    await ensureDbReady();
  }
  const pool = getPool();
  const res = await pool.query(sql, params);
  return res.rowCount ?? 0;
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  await ensureDbReady();
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
