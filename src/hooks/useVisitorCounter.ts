import { useCallback, useEffect, useState } from 'react';
import type { SealedLiveQuery } from '@neon/realtime/client';

export interface SiteVisitorLiveRow {
  id: string;
  total_count: string;
  updated_at: Date;
}

export interface VisitorCounterState {
  count: number | null;
  configured: boolean;
  loading: boolean;
  realtimeUrl: string | null;
  sealedQuery: SealedLiveQuery<SiteVisitorLiveRow> | null;
}

const VISITOR_SESSION_ID_KEY = 'aditya-visitor-session-id';
const VISITOR_COUNTED_KEY = 'aditya-visitor-counted';

let inFlightVisitorRequest: Promise<VisitorCounterState> | null = null;
let resolvedVisitorState: VisitorCounterState | null = null;

function generateVisitorSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  const randomPart = Math.random().toString(36).slice(2, 12);
  const timePart = Date.now().toString(36);
  return `v_${timePart}_${randomPart}`;
}

function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(VISITOR_SESSION_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateVisitorSessionId();
    sessionStorage.setItem(VISITOR_SESSION_ID_KEY, created);
    return created;
  } catch {
    return generateVisitorSessionId();
  }
}

function isSessionAlreadyCounted(): boolean {
  try {
    return sessionStorage.getItem(VISITOR_COUNTED_KEY) === '1';
  } catch {
    return false;
  }
}

function markSessionCounted(): void {
  try {
    sessionStorage.setItem(VISITOR_COUNTED_KEY, '1');
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

export async function fetchSealedVisitorLiveQuery(): Promise<{
  url: string | null;
  sealedQuery: SealedLiveQuery<SiteVisitorLiveRow> | null;
}> {
  try {
    const res = await fetch('/api/visitors/live-query', { method: 'GET' });
    if (!res.ok) {
      return { url: null, sealedQuery: null };
    }
    const data = (await res.json()) as {
      configured?: boolean;
      url?: string | null;
      sealedQuery?: SealedLiveQuery<SiteVisitorLiveRow> | null;
    };
    const publicEnvUrl = (
      (import.meta as unknown as { env?: Record<string, string | undefined> }).env
        ?.VITE_NEON_REALTIME_URL || ''
    ).trim();
    const resolvedUrl = (data.url || publicEnvUrl || '').trim() || null;

    if (data.configured && resolvedUrl && data.sealedQuery) {
      return { url: resolvedUrl, sealedQuery: data.sealedQuery };
    }
    return { url: null, sealedQuery: null };
  } catch {
    return { url: null, sealedQuery: null };
  }
}

async function fetchOrRegisterVisitor(): Promise<VisitorCounterState> {
  if (resolvedVisitorState) {
    return resolvedVisitorState;
  }

  if (!inFlightVisitorRequest) {
    inFlightVisitorRequest = (async () => {
      try {
        const alreadyCounted = isSessionAlreadyCounted();
        const [visitResponse, liveQueryMeta] = await Promise.all([
          alreadyCounted
            ? fetch('/api/visitors', { method: 'GET' })
            : fetch('/api/visitors', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: getOrCreateSessionId() }),
              }),
          fetchSealedVisitorLiveQuery(),
        ]);

        if (!visitResponse.ok) {
          return {
            count: null,
            configured: false,
            loading: false,
            realtimeUrl: liveQueryMeta.url,
            sealedQuery: liveQueryMeta.sealedQuery,
          };
        }

        const payload = (await visitResponse.json()) as {
          configured?: boolean;
          count?: number | null;
        };

        const configured = Boolean(payload.configured);
        const count =
          configured && typeof payload.count === 'number' && Number.isFinite(payload.count)
            ? payload.count
            : null;

        if (configured && !alreadyCounted) {
          markSessionCounted();
        }

        const nextState: VisitorCounterState = {
          count,
          configured,
          loading: false,
          realtimeUrl: liveQueryMeta.url,
          sealedQuery: liveQueryMeta.sealedQuery,
        };
        resolvedVisitorState = nextState;
        return nextState;
      } catch {
        return {
          count: null,
          configured: false,
          loading: false,
          realtimeUrl: null,
          sealedQuery: null,
        };
      } finally {
        inFlightVisitorRequest = null;
      }
    })();
  }

  return inFlightVisitorRequest;
}

export function useVisitorCounter() {
  const [state, setState] = useState<VisitorCounterState>(() => {
    if (resolvedVisitorState) return resolvedVisitorState;
    return {
      count: null,
      configured: false,
      loading: true,
      realtimeUrl: null,
      sealedQuery: null,
    };
  });
  const [liveCount, setLiveCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchOrRegisterVisitor().then((result) => {
      if (active) {
        setState(result);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Real-time Server-Sent Events stream from backend PostgreSQL updates (active whenever Neon Realtime WebSocket is not configured)
  useEffect(() => {
    if (!state.configured || (state.realtimeUrl && state.sealedQuery)) return;
    if (typeof EventSource === 'undefined') return;

    const source = new EventSource('/api/visitors/stream');
    source.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as { configured?: boolean; count?: number | null };
        if (parsed.configured && typeof parsed.count === 'number' && Number.isFinite(parsed.count)) {
          setLiveCount(parsed.count);
          if (resolvedVisitorState) {
            resolvedVisitorState = { ...resolvedVisitorState, count: parsed.count };
          }
        }
      } catch {
        // Ignore malformed heartbeat frames
      }
    };

    return () => {
      source.close();
    };
  }, [state.configured, state.realtimeUrl, state.sealedQuery]);

  const handleRealtimeSdkCount = useCallback((nextCount: number) => {
    setLiveCount(nextCount);
    if (resolvedVisitorState) {
      resolvedVisitorState = { ...resolvedVisitorState, count: nextCount };
    }
  }, []);

  const refreshSealedQuery = useCallback(async (): Promise<
    SealedLiveQuery<SiteVisitorLiveRow>
  > => {
    const res = await fetchSealedVisitorLiveQuery();
    if (!res.sealedQuery) {
      throw new Error('Neon Realtime sealed query unavailable');
    }
    return res.sealedQuery;
  }, []);

  return {
    count: liveCount ?? state.count,
    configured: state.configured,
    loading: state.loading,
    realtimeUrl: state.realtimeUrl,
    sealedQuery: state.sealedQuery,
    refreshSealedQuery,
    onRealtimeCount: handleRealtimeSdkCount,
  };
}
