import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Express, NextFunction, Request, Response } from 'express';
import { getDbPool } from './db.ts';
import { ensureCmsSchemaAndSeed } from './cmsSchema.ts';

export const SESSION_COOKIE_NAME = 'aditya_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const BCRYPT_ROUNDS = 12;

export interface AuthenticatedAdmin {
  id: number;
  email: string;
}

export interface AdminRequest extends Request {
  admin?: AuthenticatedAdmin;
}

interface RateBucket {
  timestamps: number[];
}

const loginAttemptsByIp = new Map<string, RateBucket>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_WINDOW = 8;

let envOwnerSynced = false;

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = loginAttemptsByIp.get(ip) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < RATE_WINDOW_MS);
  loginAttemptsByIp.set(ip, bucket);

  if (bucket.timestamps.length >= MAX_ATTEMPTS_PER_WINDOW) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    return { limited: true, retryAfterSec };
  }
  return { limited: false, retryAfterSec: 0 };
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const bucket = loginAttemptsByIp.get(ip) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < RATE_WINDOW_MS);
  bucket.timestamps.push(now);
  loginAttemptsByIp.set(ip, bucket);
}

function clearAttempts(ip: string): void {
  loginAttemptsByIp.delete(ip);
}

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = (process.env.SESSION_SECRET || '').trim();
  return configured.length >= 16 ? configured : EPHEMERAL_SESSION_SECRET;
}

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(`${getSessionSecret()}:${token}`).digest('hex');
}

function isHttpsRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return req.secure || proto.includes('https') || process.env.NODE_ENV === 'production';
}

function setSessionCookie(req: Request, res: Response, rawToken: string): void {
  const isHttps = isHttpsRequest(req);
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    `Max-Age=${maxAgeSec}`,
    'HttpOnly',
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isHttps) {
    parts.push('Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isHttps) {
    parts.push('Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function isValidAdminEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

export async function syncEnvAdminUser(): Promise<void> {
  if (envOwnerSynced) return;
  const pool = getDbPool();
  if (!pool) return;

  await ensureCmsSchemaAndSeed();

  const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const envPass = process.env.ADMIN_INITIAL_PASSWORD || '';

  if (envEmail && envPass && isValidAdminEmail(envEmail) && envPass.length >= 8) {
    const existingCountRes = await pool.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM admin_users;',
    );
    if (Number(existingCountRes.rows[0]?.count ?? 0) === 0) {
      const hash = await bcrypt.hash(envPass, BCRYPT_ROUNDS);
      await pool.query(
        `INSERT INTO admin_users (email, password_hash)
         VALUES ($1, $2)
         ON CONFLICT (email) DO NOTHING;`,
        [envEmail, hash],
      );
    }
  }

  envOwnerSynced = true;
}

export async function logAdminActivity(
  adminId: number | null,
  action: string,
  entityType: string,
  entityId: string | number | null,
  description: string,
): Promise<void> {
  const pool = getDbPool();
  if (!pool) return;
  try {
    await pool.query(
      `INSERT INTO admin_activity_logs (admin_id, action, entity_type, entity_id, description)
       VALUES ($1, $2, $3, $4, $5);`,
      [adminId, action, entityType, entityId !== null ? String(entityId) : null, description],
    );
  } catch (err) {
    console.error('Failed to record admin activity log:', err);
  }
}

export function requireCsrfHeader(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }

  const xRequestedWith = req.get('X-Requested-With');
  if (xRequestedWith !== 'XMLHttpRequest') {
    res.status(403).json({ error: 'Missing required CSRF verification header.' });
    return;
  }

  const origin = req.get('origin');
  const host = req.get('host');
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      const forwardedHost = req.get('x-forwarded-host');
      const allowedHosts = new Set([host, forwardedHost].filter(Boolean));
      if (process.env.FRONTEND_URL) {
        try {
          allowedHosts.add(new URL(process.env.FRONTEND_URL).host);
        } catch {}
      }
      if (process.env.APP_URL) {
        try {
          allowedHosts.add(new URL(process.env.APP_URL).host);
        } catch {}
      }

      const isCloudOrLocal =
        originHost.endsWith('.run.app') ||
        originHost.endsWith('.googleusercontent.com') ||
        originHost.startsWith('localhost') ||
        originHost.startsWith('127.0.0.1');

      if (!allowedHosts.has(originHost) && !isCloudOrLocal) {
        res.status(403).json({ error: 'Cross-origin mutation rejected.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
  }

  next();
}

export async function resolveAuthenticatedAdmin(req: Request): Promise<AuthenticatedAdmin | null> {
  const pool = getDbPool();
  if (!pool) return null;

  let rawToken =
    typeof req.cookies?.[SESSION_COOKIE_NAME] === 'string'
      ? req.cookies[SESSION_COOKIE_NAME].trim()
      : '';

  if (!rawToken) {
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
      rawToken = authHeader.slice(7).trim();
    }
  }

  if (!rawToken || rawToken.length < 24) return null;

  await ensureCmsSchemaAndSeed();
  const tokenHash = hashSessionToken(rawToken);

  const result = await pool.query<{ id: number; email: string }>(
    `SELECT u.id, u.email
     FROM admin_sessions s
     INNER JOIN admin_users u ON u.id = s.admin_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1;`,
    [tokenHash],
  );

  return result.rows[0] ?? null;
}

export async function requireAdmin(
  req: AdminRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const admin = await resolveAuthenticatedAdmin(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required. Please sign in as portfolio owner.' });
      return;
    }
    req.admin = admin;
    next();
  } catch (err) {
    console.error('Admin session verification error:', err);
    res.status(503).json({ error: 'Authentication service unavailable.' });
  }
}

async function createSessionForAdmin(req: Request, res: Response, adminId: number): Promise<string> {
  const pool = getDbPool();
  if (!pool) throw new Error('Database not configured.');

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await pool.query('DELETE FROM admin_sessions WHERE expires_at <= NOW();');
  await pool.query(
    'INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES ($1, $2, $3);',
    [tokenHash, adminId, expiresAt],
  );
  await pool.query('UPDATE admin_users SET last_login = NOW() WHERE id = $1;', [adminId]);

  setSessionCookie(req, res, rawToken);
  return rawToken;
}

export function registerAuthRoutes(app: Express): void {
  app.get('/api/auth/status', async (req, res) => {
    try {
      const pool = getDbPool();
      if (!pool) {
        return res.json({
          configured: false,
          authenticated: false,
          needsBootstrap: false,
          admin: null,
        });
      }

      await syncEnvAdminUser();
      const countRes = await pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM admin_users;');
      const totalAdmins = Number(countRes.rows[0]?.count ?? 0);
      const admin = await resolveAuthenticatedAdmin(req);

      return res.json({
        configured: true,
        authenticated: Boolean(admin),
        needsBootstrap: totalAdmins === 0,
        admin: admin ? { id: admin.id, email: admin.email } : null,
      });
    } catch (err) {
      console.error('Auth status check failed:', err);
      return res.status(503).json({
        configured: false,
        authenticated: false,
        needsBootstrap: false,
        admin: null,
        error: 'Database unavailable.',
      });
    }
  });

  // One-time secure owner account creation only when zero admin_users exist
  app.post('/api/auth/bootstrap', requireCsrfHeader, async (req, res) => {
    const ip = getClientIp(req);
    const rate = isRateLimited(ip);
    if (rate.limited) {
      return res
        .status(429)
        .set('Retry-After', String(rate.retryAfterSec))
        .json({ error: 'Too many attempts. Please wait and try again.' });
    }

    const pool = getDbPool();
    if (!pool) {
      return res.status(503).json({ error: 'Database is not configured.' });
    }

    const body = req.body as Record<string, unknown> | undefined;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!isValidAdminEmail(email)) {
      return res.status(400).json({ error: 'Enter a valid owner email address.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }

    await ensureCmsSchemaAndSeed();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('LOCK TABLE admin_users IN EXCLUSIVE MODE;');

      const countRes = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM admin_users;');
      if (Number(countRes.rows[0]?.count ?? 0) > 0) {
        await client.query('ROLLBACK');
        return res.status(409).json({
          error: 'Owner account is already initialized. Public registration is disabled.',
        });
      }

      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      const inserted = await client.query<{ id: number; email: string }>(
        'INSERT INTO admin_users (email, password_hash) VALUES ($1, $2) RETURNING id, email;',
        [email, passwordHash],
      );
      await client.query('COMMIT');

      const owner = inserted.rows[0];
      const sessionToken = await createSessionForAdmin(req, res, owner.id);
      await logAdminActivity(owner.id, 'BOOTSTRAP', 'auth', owner.id, 'Initialized owner account');
      clearAttempts(ip);

      return res.status(201).json({
        ok: true,
        token: sessionToken,
        admin: { id: owner.id, email: owner.email },
      });
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      console.error('Owner bootstrap error:', err);
      return res.status(500).json({ error: 'Could not initialize owner account.' });
    } finally {
      client.release();
    }
  });

  app.post('/api/auth/login', requireCsrfHeader, async (req, res) => {
    const ip = getClientIp(req);
    const rate = isRateLimited(ip);
    if (rate.limited) {
      return res
        .status(429)
        .set('Retry-After', String(rate.retryAfterSec))
        .json({ error: 'Too many login attempts. Please wait 15 minutes before retrying.' });
    }

    const pool = getDbPool();
    if (!pool) {
      return res.status(503).json({ error: 'Database is not configured.' });
    }

    const body = req.body as Record<string, unknown> | undefined;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!isValidAdminEmail(email) || password.length === 0 || password.length > 128) {
      recordFailedAttempt(ip);
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
      await syncEnvAdminUser();
      const userRes = await pool.query<{ id: number; email: string; password_hash: string }>(
        'SELECT id, email, password_hash FROM admin_users WHERE LOWER(email) = $1 LIMIT 1;',
        [email],
      );
      const user = userRes.rows[0];
      if (!user) {
        recordFailedAttempt(ip);
        return res.status(401).json({ error: 'Invalid owner credentials.' });
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        recordFailedAttempt(ip);
        return res.status(401).json({ error: 'Invalid owner credentials.' });
      }

      clearAttempts(ip);
      const sessionToken = await createSessionForAdmin(req, res, user.id);
      await logAdminActivity(user.id, 'LOGIN', 'auth', user.id, 'Owner signed in to dashboard');

      return res.json({
        ok: true,
        token: sessionToken,
        admin: { id: user.id, email: user.email },
      });
    } catch (err) {
      console.error('Admin login failed:', err);
      return res.status(500).json({ error: 'Login failed due to server error.' });
    }
  });

  app.post('/api/auth/logout', requireCsrfHeader, async (req: AdminRequest, res) => {
    const pool = getDbPool();
    let rawToken =
      typeof req.cookies?.[SESSION_COOKIE_NAME] === 'string'
        ? req.cookies[SESSION_COOKIE_NAME].trim()
        : '';
    if (!rawToken) {
      const authHeader = req.headers.authorization;
      if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
        rawToken = authHeader.slice(7).trim();
      }
    }

    try {
      if (pool && rawToken) {
        const tokenHash = hashSessionToken(rawToken);
        const admin = await resolveAuthenticatedAdmin(req);
        await pool.query('DELETE FROM admin_sessions WHERE token_hash = $1;', [tokenHash]);
        if (admin) {
          await logAdminActivity(admin.id, 'LOGOUT', 'auth', admin.id, 'Owner signed out');
        }
      }
    } catch (err) {
      console.error('Logout cleanup warning:', err);
    }

    clearSessionCookie(req, res);
    return res.json({ ok: true });
  });

  app.post('/api/auth/change-password', requireCsrfHeader, requireAdmin, async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool || !req.admin) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const body = req.body as Record<string, unknown> | undefined;
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword || newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }

    try {
      const userRes = await pool.query<{ password_hash: string }>(
        'SELECT password_hash FROM admin_users WHERE id = $1 LIMIT 1;',
        [req.admin.id],
      );
      const user = userRes.rows[0];
      if (!user) {
        return res.status(404).json({ error: 'Owner account not found.' });
      }

      const matches = await bcrypt.compare(currentPassword, user.password_hash);
      if (!matches) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }

      const nextHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
      await pool.query(
        'UPDATE admin_users SET password_hash = $1, updated_at = NOW() WHERE id = $2;',
        [nextHash, req.admin.id],
      );

      let currentRawToken =
        typeof req.cookies?.[SESSION_COOKIE_NAME] === 'string'
          ? req.cookies[SESSION_COOKIE_NAME].trim()
          : '';
      if (!currentRawToken) {
        const authHeader = req.headers.authorization;
        if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
          currentRawToken = authHeader.slice(7).trim();
        }
      }
      if (currentRawToken) {
        const currentHash = hashSessionToken(currentRawToken);
        await pool.query(
          'DELETE FROM admin_sessions WHERE admin_id = $1 AND token_hash <> $2;',
          [req.admin.id, currentHash],
        );
      } else {
        await pool.query('DELETE FROM admin_sessions WHERE admin_id = $1;', [req.admin.id]);
      }

      await logAdminActivity(
        req.admin.id,
        'UPDATE_PASSWORD',
        'auth',
        req.admin.id,
        'Updated owner dashboard password',
      );

      return res.json({ ok: true });
    } catch (err) {
      console.error('Password change failed:', err);
      return res.status(500).json({ error: 'Unable to update password.' });
    }
  });
}
