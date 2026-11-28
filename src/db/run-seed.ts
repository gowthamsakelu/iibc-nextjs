import { getPool } from '../lib/db';
import { ensureSchema } from './schema';
import { seedDatabaseIfEmpty } from './seed';

async function main() {
  console.log('Connecting to Neon PostgreSQL...');
  const pool = getPool();
  await ensureSchema(pool);
  console.log('Schema verified.');
  await seedDatabaseIfEmpty(pool);
  console.log('Database seeded successfully.');
  await pool.end();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
