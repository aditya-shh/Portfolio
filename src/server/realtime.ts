import { createRealtime, rawSql, type SealedLiveQuery } from '@neon/realtime/server';
import { ensureVisitorTables, getDatabaseNameFromUrl, getDatabaseUrl } from './visitors.ts';

export interface SiteVisitorLiveRow {
  id: string;
  total_count: string;
  updated_at: Date;
}

export interface SealedVisitorQueryResponse {
  configured: boolean;
  url: string | null;
  sealedQuery: SealedLiveQuery<SiteVisitorLiveRow> | null;
}

function getRealtimeEnv(): { url: string; secret: string; db: string } | null {
  const url = (process.env.NEON_REALTIME_URL || process.env.VITE_NEON_REALTIME_URL || '').trim();
  const secret = (process.env.NEON_REALTIME_SECRET || '').trim();
  const dbUrl = getDatabaseUrl();

  if (!url || !secret || !dbUrl) {
    return null;
  }

  return {
    url,
    secret,
    db: getDatabaseNameFromUrl(),
  };
}

export const liveVisitorCountQuery = rawSql<SiteVisitorLiveRow>(
  `SELECT id, total_count, updated_at FROM site_visitors WHERE id = $1`,
  ['main'],
);

export async function createSealedVisitorQuery(): Promise<SealedVisitorQueryResponse> {
  const env = getRealtimeEnv();
  if (!env) {
    return {
      configured: false,
      url: null,
      sealedQuery: null,
    };
  }

  await ensureVisitorTables();

  const realtime = createRealtime({
    secret: env.secret,
    db: env.db,
    debugMode: process.env.NODE_ENV !== 'production',
  });

  const sealedQuery = await realtime.seal({
    query: liveVisitorCountQuery,
  });

  return {
    configured: true,
    url: env.url,
    sealedQuery,
  };
}
