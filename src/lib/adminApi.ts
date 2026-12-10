import type { AuthStatusResponse } from '../types/cms';

const LEGACY_TOKEN_STORAGE_KEY = 'aditya_admin_token';

// Store fallback bearer token strictly in JavaScript memory (never in localStorage or sessionStorage)
let inMemoryAdminToken: string | null = null;

try {
  localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
} catch {
  // Ignore storage restrictions
}

export function getStoredAdminToken(): string | null {
  return inMemoryAdminToken;
}

export function setStoredAdminToken(token: string): void {
  inMemoryAdminToken = token || null;
}

export function clearStoredAdminToken(): void {
  inMemoryAdminToken = null;
  try {
    localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

async function parseJsonSafe<T>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(res.statusText || 'Unexpected server response.');
  }
}

export async function adminFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getStoredAdminToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...init,
    credentials: 'include',
    headers,
  });

  const payload = await parseJsonSafe<T & { error?: string }>(res);
  if (!res.ok) {
    throw new Error(payload?.error || `Request failed (${res.status}).`);
  }
  return payload;
}

export async function getAuthStatus(): Promise<AuthStatusResponse> {
  return adminFetch<AuthStatusResponse>('/api/auth/status', { method: 'GET' });
}

export async function uploadCmsAsset(
  file: File,
  folder: string,
): Promise<{
  url: string;
  publicId: string;
  resourceType: string;
  assetType: 'image' | 'pdf';
  bytes: number;
  format: string;
}> {
  const form = new FormData();
  form.append('folder', folder);
  form.append('file', file);

  return adminFetch('/api/admin/upload', {
    method: 'POST',
    body: form,
  });
}

export async function adminFetchBlob(url: string): Promise<Blob> {
  const headers = new Headers();
  headers.set('X-Requested-With', 'XMLHttpRequest');

  const token = getStoredAdminToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers,
  });

  if (!res.ok) {
    throw new Error(`Unable to load asset preview (${res.status}).`);
  }
  return res.blob();
}
