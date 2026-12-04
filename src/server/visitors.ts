import { EventEmitter } from 'node:events';
import { getDatabaseNameFromUrl, getDatabaseUrl, getDbPool } from './db.ts';

export { getDatabaseNameFromUrl, getDatabaseUrl };

export interface VisitorCountResult {
  configured: boolean;
  count: number | null;
  updatedAt?: string | null;
  incremented?: boolean;
  txid?: string | null;
}

const SESSION_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;

let schemaReadyPromise: Promise<void> | null = null;
const visitorUpdateBus = new EventEmitter();
visitorUpdateBus.setMaxListeners(200);

function getPool() {
  return getDbPool();
}

export async function ensureVisitorTables(): Promise<boolean> {
  const dbPool = getPool();
  if (!dbPool) return false;

  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await dbPool.query(`
        CREATE TABLE IF NOT EXISTS site_visitors (
          id TEXT PRIMARY KEY,
          total_count BIGINT NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await dbPool.query(`
        CREATE TABLE IF NOT EXISTS visitor_sessions (
          session_id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await dbPool.query(`
        CREATE TABLE IF NOT EXISTS visitor_events (
          id BIGSERIAL PRIMARY KEY,
          session_id TEXT NOT NULL,
          total_after BIGINT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await dbPool.query(
        `INSERT INTO site_visitors (id, total_count) VALUES ($1, 0) ON CONFLICT (id) DO NOTHING;`,
        ['main'],
      );
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  await schemaReadyPromise;
  return true;
}

export function isValidVisitorSessionId(sessionId: unknown): sessionId is string {
  return typeof sessionId === 'string' && SESSION_ID_PATTERN.test(sessionId.trim());
}

export function subscribeVisitorUpdates(
  listener: (payload: { count: number; updatedAt: string }) => void,
): () => void {
  visitorUpdateBus.on('update', listener);
  return () => {
    visitorUpdateBus.off('update', listener);
  };
}

export async function getVisitorCount(): Promise<VisitorCountResult> {
  const dbPool = getPool();
  if (!dbPool) {
    return { configured: false, count: null, updatedAt: null };
  }

  try {
    await ensureVisitorTables();
    const result = await dbPool.query<{ total_count: string; updated_at: Date }>(
      `SELECT total_count, updated_at FROM site_visitors WHERE id = $1 LIMIT 1;`,
      ['main'],
    );
    const row = result.rows[0];
    const total = Number(row?.total_count ?? 0);
    return {
      configured: true,
      count: Number.isFinite(total) ? total : 0,
      updatedAt: row?.updated_at ? new Date(row.updated_at).toISOString() : null,
    };
  } catch (error) {
    console.error('Failed to read visitor count from PostgreSQL:', error);
    throw new Error('Unable to retrieve visitor count at this time.');
  }
}

export async function incrementVisitorCount(sessionId: string): Promise<VisitorCountResult> {
  const dbPool = getPool();
  if (!dbPool) {
    return { configured: false, count: null, updatedAt: null, incremented: false, txid: null };
  }

  await ensureVisitorTables();
  const client = await dbPool.connect();

  try {
    await client.query('BEGIN');

    const sessionInsert = await client.query(
      `INSERT INTO visitor_sessions (session_id) VALUES ($1) ON CONFLICT (session_id) DO NOTHING RETURNING session_id;`,
      [sessionId],
    );

    const isNewSession = (sessionInsert.rowCount ?? 0) === 1;
    let totalCount = 0;
    let updatedAtIso = new Date().toISOString();
    let txid: string | null = null;

    if (isNewSession) {
      const counterUpdate = await client.query<{
        total_count: string;
        updated_at: Date;
        txid: string;
      }>(
        `INSERT INTO site_visitors (id, total_count, updated_at)
         VALUES ($1, 1, NOW())
         ON CONFLICT (id)
         DO UPDATE SET total_count = site_visitors.total_count + 1, updated_at = NOW()
         RETURNING total_count, updated_at, pg_current_xact_id()::text AS txid;`,
        ['main'],
      );
      const row = counterUpdate.rows[0];
      totalCount = Number(row?.total_count ?? 1);
      if (row?.updated_at) {
        updatedAtIso = new Date(row.updated_at).toISOString();
      }
      txid = row?.txid ?? null;

      await client.query(
        `INSERT INTO visitor_events (session_id, total_after) VALUES ($1, $2);`,
        [sessionId, totalCount],
      );
    } else {
      const existing = await client.query<{ total_count: string; updated_at: Date }>(
        `SELECT total_count, updated_at FROM site_visitors WHERE id = $1 LIMIT 1;`,
        ['main'],
      );
      const row = existing.rows[0];
      totalCount = Number(row?.total_count ?? 0);
      if (row?.updated_at) {
        updatedAtIso = new Date(row.updated_at).toISOString();
      }
    }

    await client.query('COMMIT');

    const safeTotal = Number.isFinite(totalCount) ? totalCount : 0;
    if (isNewSession) {
      visitorUpdateBus.emit('update', { count: safeTotal, updatedAt: updatedAtIso });
    }

    return {
      configured: true,
      count: safeTotal,
      updatedAt: updatedAtIso,
      incremented: isNewSession,
      txid,
    };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Failed to increment visitor count in PostgreSQL:', error);
    throw new Error('Unable to update visitor count at this time.');
  } finally {
    client.release();
  }
}
