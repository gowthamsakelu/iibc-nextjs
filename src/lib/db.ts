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
      const indexSqls = [
        'CREATE INDEX IF NOT EXISTS idx_projects_archived_stage_id ON projects(is_archived, stage, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_projects_reg_ref ON projects(registration_reference)',
        'CREATE INDEX IF NOT EXISTS idx_mentor_allocations_proj_fac ON mentor_allocations(project_id, faculty_id)',
        'CREATE INDEX IF NOT EXISTS idx_projects_lead_user_id ON projects(lead_user_id)',
        'CREATE INDEX IF NOT EXISTS idx_team_members_project_id ON team_members(project_id, is_lead DESC, id ASC)',
        'CREATE INDEX IF NOT EXISTS idx_team_members_email_lower ON team_members(LOWER(email))',
        'CREATE INDEX IF NOT EXISTS idx_project_updates_project_id ON project_updates(project_id, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_project_eval_criteria_proj ON project_evaluation_criteria(project_id, sort_order ASC, id ASC)',
        'CREATE INDEX IF NOT EXISTS idx_reg_docs_project_id ON registration_documents(project_id, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_reg_docs_reg_id ON registration_documents(registration_id)',
        'CREATE INDEX IF NOT EXISTS idx_funding_grants_project_id ON funding_grants(project_id, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_fund_requests_project_id ON fund_requests(project_id, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_fund_request_docs_project_id ON fund_request_documents(project_id, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_fund_disbursements_project_id ON fund_disbursements(project_id, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_fund_expenses_project_id ON fund_expenses(project_id, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_fund_expense_docs_project_id ON fund_expense_documents(project_id, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_announcements_status_id ON announcements(status, id DESC)',
        'CREATE INDEX IF NOT EXISTS idx_evaluations_project_id ON evaluations(project_id, evaluated_at DESC)',
        'CREATE INDEX IF NOT EXISTS idx_users_role_id ON users(role, id ASC)',
      ];
      await Promise.all(indexSqls.map((s) => pool.query(s).catch(() => {})));

      // Ensure every project has a unique random 6-digit Project ID (100000-999999) in the DB
      const missingRefRows = await pool
        .query<{ id: number }>(
          `SELECT id FROM projects
           WHERE registration_reference IS NULL
              OR TRIM(registration_reference) !~ '^[1-9][0-9]{5}$'`
        )
        .then((r) => r.rows)
        .catch(() => []);
      if (missingRefRows.length > 0) {
        const existingRefs = await pool
          .query<{ registration_reference: string }>(
            `SELECT registration_reference FROM projects WHERE registration_reference ~ '^[1-9][0-9]{5}$'
             UNION
             SELECT registration_reference FROM project_registrations WHERE registration_reference ~ '^[1-9][0-9]{5}$'`
          )
          .then((r) => r.rows)
          .catch(() => []);
        const used = new Set(existingRefs.map((r) => String(r.registration_reference).trim()));
        for (const row of missingRefRows) {
          let candidate = '';
          for (let i = 0; i < 50; i++) {
            const c = String(Math.floor(100000 + Math.random() * 900000));
            if (!used.has(c)) {
              candidate = c;
              break;
            }
          }
          if (!candidate) {
            let n = 100000;
            while (used.has(String(n)) && n <= 999999) n++;
            candidate = String(n);
          }
          used.add(candidate);
          await pool
            .query(`UPDATE projects SET registration_reference = $1 WHERE id = $2`, [candidate, row.id])
            .catch(() => {});
          await pool
            .query(`UPDATE project_registrations SET registration_reference = $1 WHERE project_id = $2`, [
              candidate,
              row.id,
            ])
            .catch(() => {});
        }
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
