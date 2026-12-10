import { Pool } from 'pg';

let pool: Pool | null = null;

export function getDatabaseUrl(): string | null {
  const url = (process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || '').trim();
  return url.length > 0 ? url : null;
}

export function getDatabaseNameFromUrl(): string {
  const dbUrl = getDatabaseUrl();
  if (!dbUrl) return 'neondb';
  try {
    const parsed = new URL(dbUrl);
    const name = parsed.pathname.replace(/^\/+/, '').trim();
    return name || 'neondb';
  } catch {
    return 'neondb';
  }
}

export function getDbPool(): Pool | null {
  const dbUrl = getDatabaseUrl();
  if (!dbUrl) return null;

  if (!pool) {
    const disableSsl = /sslmode=disable/i.test(dbUrl) || /localhost|127\.0\.0\.1/.test(dbUrl);
    const normalizedUrl = disableSsl
      ? dbUrl
      : dbUrl.replace(/sslmode=require/i, 'sslmode=verify-full');

    pool = new Pool({
      connectionString: normalizedUrl,
      max: 8,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 10000,
      ssl: disableSsl ? false : { rejectUnauthorized: false },
    });

    pool.on('error', (err) => {
      console.error('PostgreSQL pool error:', err.message);
    });
  }

  return pool;
}
