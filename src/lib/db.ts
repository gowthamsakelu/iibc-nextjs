import { Pool, PoolClient, QueryResultRow, neonConfig } from '@neondatabase/serverless';
import { ensureSchema } from '@/db/schema';
import { seedDatabaseIfEmpty } from '@/db/seed';

neonConfig.poolQueryViaFetch = true;

function isTransientDbError(err: unknown): boolean {
  const msg = String((err as { message?: string })?.message || err || '').toLowerCase();
  const code = String((err as { cause?: { code?: string }; code?: string })?.cause?.code || (err as { code?: string })?.code || '').toUpperCase();
  return (
    msg.includes('fetch failed') ||
    msg.includes('connect timeout') ||
    code === 'UND_ERR_CONNECT_TIMEOUT' ||
    code === 'ECONNRESET' ||
    code === 'ETIMEDOUT'
  );
}

async function withDbRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < retries && isTransientDbError(err)) {
        await new Promise((r) => setTimeout(r, 250 * (i + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

declare global {
  var __neonPool: Pool | undefined;
  var __dbInitPromise: Promise<void> | undefined;
}

function getDatabaseUrl(): string {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.STORAGE_URL ||
    process.env.NEON_DATABASE_URL;
  if (!url) {
    throw new Error('Database connection URL is not set. Checked DATABASE_URL, POSTGRES_URL, STORAGE_URL, etc.');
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
      const check = await withDbRetry(() =>
        pool.query<{ cnt: string }>(
          `SELECT COUNT(*)::text AS cnt
           FROM information_schema.tables
           WHERE table_schema = 'public'
             AND table_name IN ('users', 'projects', 'announcements')`
        )
      ).catch(() => null);
      const tableCount = Number(check?.rows?.[0]?.cnt || 0);
      if (tableCount < 3) {
        await ensureSchema(pool);
        await seedDatabaseIfEmpty(pool);
      }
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
  const res = await withDbRetry(() => pool.query<T>(sql, params));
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
  const res = await withDbRetry(() => pool.query(sql, params));
  return res.rowCount ?? 0;
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  await ensureDbReady();
  const pool = getPool();
  let client: PoolClient;
  try {
    client = await pool.connect();
  } catch {
    // Fallback to HTTP pool.query when WebSocket connect is blocked/unavailable
    const httpClient = {
      query: (sql: string, params?: unknown[]) => pool.query(sql, params),
      release: () => {},
    } as unknown as PoolClient;
    return fn(httpClient);
  }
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
