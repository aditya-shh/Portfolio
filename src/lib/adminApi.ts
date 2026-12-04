import type { AuthStatusResponse } from '../types/cms';

const TOKEN_STORAGE_KEY = 'aditya_admin_token';

export function getStoredAdminToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {}
}

export function clearStoredAdminToken(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {}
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
