import { EventEmitter } from 'node:events';
import { getDatabaseNameFromUrl, getDatabaseUrl, getDbPool } from './db.ts';

export { getDatabaseNameFromUrl, getDatabaseUrl };

export interface VisitorCountResult {
  configured: boolean;
  count: number | null;
  assignedNumber: number | null;
  updatedAt?: string | null;
  incremented?: boolean;
  txid?: string | null;
  error?: string;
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
          visitor_number BIGINT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await dbPool.query(`
        ALTER TABLE visitor_sessions
        ADD COLUMN IF NOT EXISTS visitor_number BIGINT;
      `);
      await dbPool.query(`
        CREATE TABLE IF NOT EXISTS visitor_events (
          id BIGSERIAL PRIMARY KEY,
          session_id TEXT NOT NULL,
          total_after BIGINT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      // Initialize to 0 only when the main row does not exist; never overwrite existing DB records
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

export async function getVisitorCount(sessionId?: string | null): Promise<VisitorCountResult> {
  const dbPool = getPool();
  if (!dbPool) {
    return {
      configured: false,
      count: null,
      assignedNumber: null,
      updatedAt: null,
      error: 'Visitor database is not configured.',
    };
  }

  try {
    await ensureVisitorTables();
    const result = await dbPool.query<{ total_count: string; updated_at: Date }>(
      `SELECT total_count, updated_at FROM site_visitors WHERE id = $1 LIMIT 1;`,
      ['main'],
    );
    const row = result.rows[0];
    const parsedTotal = row ? Number(row.total_count) : null;
    const total = parsedTotal !== null && Number.isFinite(parsedTotal) ? parsedTotal : null;

    let assignedNumber: number | null = null;
    if (sessionId && isValidVisitorSessionId(sessionId)) {
      const sessionRes = await dbPool.query<{ visitor_number: string | null }>(
        `SELECT visitor_number FROM visitor_sessions WHERE session_id = $1 LIMIT 1;`,
        [sessionId.trim()],
      );
      const rawAssigned = sessionRes.rows[0]?.visitor_number;
      if (rawAssigned !== null && rawAssigned !== undefined) {
        const parsedAssigned = Number(rawAssigned);
        if (Number.isFinite(parsedAssigned)) {
          assignedNumber = parsedAssigned;
        }
      }
    }

    return {
      configured: true,
      count: total,
      assignedNumber,
      updatedAt: row?.updated_at ? new Date(row.updated_at).toISOString() : null,
    };
  } catch (error) {
    console.error('Failed to read visitor count from PostgreSQL:', error);
    return {
      configured: false,
      count: null,
      assignedNumber: null,
      updatedAt: null,
      error: 'Unable to query visitor count from database.',
    };
  }
}

export async function incrementVisitorCount(sessionId: string): Promise<VisitorCountResult> {
  const dbPool = getPool();
  if (!dbPool) {
    return {
      configured: false,
      count: null,
      assignedNumber: null,
      updatedAt: null,
      incremented: false,
      txid: null,
      error: 'Visitor database is not configured.',
    };
  }

  const cleanSessionId = sessionId.trim();

  try {
    await ensureVisitorTables();
    const client = await dbPool.connect();

    try {
      await client.query('BEGIN');

      const sessionInsert = await client.query(
        `INSERT INTO visitor_sessions (session_id) VALUES ($1) ON CONFLICT (session_id) DO NOTHING RETURNING session_id;`,
        [cleanSessionId],
      );

      const isNewSession = (sessionInsert.rowCount ?? 0) === 1;
      let totalCount: number | null = null;
      let assignedNumber: number | null = null;
      let updatedAtIso = new Date().toISOString();
      let txid: string | null = null;

      if (isNewSession) {
        // Atomic increment protected by PostgreSQL row lock on id='main'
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
        const parsed = Number(row?.total_count);
        if (Number.isFinite(parsed)) {
          totalCount = parsed;
          assignedNumber = parsed;
        }
        if (row?.updated_at) {
          updatedAtIso = new Date(row.updated_at).toISOString();
        }
        txid = row?.txid ?? null;

        if (assignedNumber !== null) {
          await client.query(
            `UPDATE visitor_sessions SET visitor_number = $1 WHERE session_id = $2;`,
            [assignedNumber, cleanSessionId],
          );
          await client.query(
            `INSERT INTO visitor_events (session_id, total_after) VALUES ($1, $2);`,
            [cleanSessionId, assignedNumber],
          );
        }
      } else {
        const [existingTotal, existingSession] = await Promise.all([
          client.query<{ total_count: string; updated_at: Date }>(
            `SELECT total_count, updated_at FROM site_visitors WHERE id = $1 LIMIT 1;`,
            ['main'],
          ),
          client.query<{ visitor_number: string | null }>(
            `SELECT visitor_number FROM visitor_sessions WHERE session_id = $1 LIMIT 1;`,
            [cleanSessionId],
          ),
        ]);

        const row = existingTotal.rows[0];
        const parsedTotal = row ? Number(row.total_count) : null;
        if (parsedTotal !== null && Number.isFinite(parsedTotal)) {
          totalCount = parsedTotal;
        }
        if (row?.updated_at) {
          updatedAtIso = new Date(row.updated_at).toISOString();
        }

        const rawAssigned = existingSession.rows[0]?.visitor_number;
        if (rawAssigned !== null && rawAssigned !== undefined) {
          const parsedAssigned = Number(rawAssigned);
          if (Number.isFinite(parsedAssigned)) {
            assignedNumber = parsedAssigned;
          }
        }
      }

      await client.query('COMMIT');

      if (isNewSession && totalCount !== null) {
        visitorUpdateBus.emit('update', { count: totalCount, updatedAt: updatedAtIso });
      }

      return {
        configured: true,
        count: totalCount,
        assignedNumber,
        updatedAt: updatedAtIso,
        incremented: isNewSession,
        txid,
      };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to increment visitor count in PostgreSQL:', error);
    return {
      configured: false,
      count: null,
      assignedNumber: null,
      updatedAt: null,
      incremented: false,
      txid: null,
      error: 'Unable to register visitor in database.',
    };
  }
}
