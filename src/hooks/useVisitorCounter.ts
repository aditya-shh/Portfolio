import { useCallback, useEffect, useState } from 'react';
import type { SealedLiveQuery } from '@neon/realtime/client';

export interface SiteVisitorLiveRow {
  id: string;
  total_count: string;
  updated_at: Date;
}

export interface VisitorCounterState {
  count: number | null;
  assignedNumber: number | null;
  configured: boolean;
  loading: boolean;
  error: string | null;
  realtimeUrl: string | null;
  sealedQuery: SealedLiveQuery<SiteVisitorLiveRow> | null;
}

const VISITOR_SESSION_ID_KEY = 'aditya-visitor-session-id';
const VISITOR_COUNTED_KEY = 'aditya-visitor-counted';
const VISITOR_ASSIGNED_KEY = 'aditya-visitor-assigned';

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

function markSessionCounted(assignedNumber: number | null): void {
  try {
    sessionStorage.setItem(VISITOR_COUNTED_KEY, '1');
    if (assignedNumber !== null && Number.isFinite(assignedNumber)) {
      sessionStorage.setItem(VISITOR_ASSIGNED_KEY, String(assignedNumber));
    }
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

function getCachedAssignedNumber(): number | null {
  try {
    const raw = sessionStorage.getItem(VISITOR_ASSIGNED_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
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
        const sessionId = getOrCreateSessionId();
        const alreadyCounted = isSessionAlreadyCounted();
        const [visitResponse, liveQueryMeta] = await Promise.all([
          alreadyCounted
            ? fetch(`/api/visitors?sessionId=${encodeURIComponent(sessionId)}`, {
                method: 'GET',
                credentials: 'include',
              })
            : fetch('/api/visitors', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId }),
              }),
          fetchSealedVisitorLiveQuery(),
        ]);

        if (!visitResponse.ok) {
          return {
            count: null,
            assignedNumber: null,
            configured: false,
            loading: false,
            error: 'Visitor database unavailable.',
            realtimeUrl: liveQueryMeta.url,
            sealedQuery: liveQueryMeta.sealedQuery,
          };
        }

        const payload = (await visitResponse.json()) as {
          configured?: boolean;
          count?: number | null;
          assignedNumber?: number | null;
          error?: string;
        };

        const configured = Boolean(payload.configured);
        const count =
          configured && typeof payload.count === 'number' && Number.isFinite(payload.count)
            ? payload.count
            : null;

        const serverAssigned =
          configured &&
          typeof payload.assignedNumber === 'number' &&
          Number.isFinite(payload.assignedNumber)
            ? payload.assignedNumber
            : null;
        const assignedNumber = serverAssigned ?? getCachedAssignedNumber();

        if (configured && !alreadyCounted) {
          markSessionCounted(assignedNumber);
        }

        const nextState: VisitorCounterState = {
          count,
          assignedNumber,
          configured,
          loading: false,
          error: payload.error ?? null,
          realtimeUrl: liveQueryMeta.url,
          sealedQuery: liveQueryMeta.sealedQuery,
        };
        if (configured) {
          resolvedVisitorState = nextState;
        }
        return nextState;
      } catch {
        return {
          count: null,
          assignedNumber: null,
          configured: false,
          loading: false,
          error: 'Unable to reach visitor service.',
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

export function formatVisitorDigits(value: number | null, minDigits = 6): string | null {
  if (value === null || !Number.isFinite(value) || value < 0) return null;
  return String(Math.floor(value)).padStart(minDigits, '0');
}

export function useVisitorCounter() {
  const [state, setState] = useState<VisitorCounterState>(() => {
    if (resolvedVisitorState) return resolvedVisitorState;
    return {
      count: null,
      assignedNumber: null,
      configured: false,
      loading: true,
      error: null,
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
    assignedNumber: state.assignedNumber,
    configured: state.configured,
    loading: state.loading,
    error: state.error,
    realtimeUrl: state.realtimeUrl,
    sealedQuery: state.sealedQuery,
    refreshSealedQuery,
    onRealtimeCount: handleRealtimeSdkCount,
  };
}
