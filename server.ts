import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import cookieParser from 'cookie-parser';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getVisitorCount,
  incrementVisitorCount,
  isValidVisitorSessionId,
  subscribeVisitorUpdates,
} from './src/server/visitors.ts';
import { createSealedVisitorQuery } from './src/server/realtime.ts';
import { registerAuthRoutes } from './src/server/auth.ts';
import { getPublishedProjectSlugs, registerCmsRoutes } from './src/server/cmsRoutes.ts';
import { ensureCmsSchemaAndSeed, sanitizeHttpUrl } from './src/server/cmsSchema.ts';
import { getDbPool } from './src/server/db.ts';
import {
  createIpRateLimiter,
  securityHeadersMiddleware,
  validateSafeRemoteUrl,
} from './src/server/security.ts';
import {
  fetchCloudinaryAssetSigned,
  parseCloudinaryUrl,
} from './src/server/cloudinary.ts';

const VISITOR_COOKIE_NAME = 'aditya_visitor_sid';
const TRUSTED_ASSET_HOSTS = ['res.cloudinary.com'];
const MAX_REMOTE_ASSET_BYTES = 15 * 1024 * 1024;

function isHttpsReq(req: express.Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return req.secure || proto.includes('https') || process.env.NODE_ENV === 'production';
}

function setVisitorCookie(req: express.Request, res: express.Response, sessionId: string): void {
  const isHttps = isHttpsReq(req);
  const maxAgeSec = 30 * 24 * 60 * 60; // 30 days persistent visit identity
  const parts = [
    `${VISITOR_COOKIE_NAME}=${encodeURIComponent(sessionId)}`,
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

async function fetchTrustedRemoteBuffer(
  rawUrl: string,
  allowedHosts?: string[],
): Promise<{ buffer: Buffer; contentType: string | null } | null> {
  const check = await validateSafeRemoteUrl(rawUrl, { allowedHosts, allowHttp: false });
  if (!check.ok) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const remoteRes = await fetch(check.url.toString(), {
      redirect: 'error',
      signal: controller.signal,
    });
    if (!remoteRes.ok) {
      return null;
    }

    const contentLen = Number(remoteRes.headers.get('content-length') || '0');
    if (Number.isFinite(contentLen) && contentLen > MAX_REMOTE_ASSET_BYTES) {
      return null;
    }

    const arrayBuf = await remoteRes.arrayBuffer();
    if (arrayBuf.byteLength > MAX_REMOTE_ASSET_BYTES) {
      return null;
    }

    return {
      buffer: Buffer.from(arrayBuf),
      contentType: remoteRes.headers.get('content-type'),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchRemoteOrSignedCloudinary(
  rawUrl: string | null | undefined,
  publicIdHint?: string | null,
  preferredResourceType: 'image' | 'raw' = 'raw',
): Promise<{ buffer: Buffer; contentType: string | null } | null> {
  const cleanUrl = (rawUrl || '').trim();
  if (cleanUrl && /^https:\/\//i.test(cleanUrl)) {
    const direct = await fetchTrustedRemoteBuffer(cleanUrl, TRUSTED_ASSET_HOSTS);
    if (direct) {
      return direct;
    }

    const parsed = parseCloudinaryUrl(cleanUrl);
    if (parsed) {
      const signed = await fetchCloudinaryAssetSigned(parsed.publicId, parsed.resourceType);
      if (signed) return signed;
    }
  }

  const cleanPublicId = (publicIdHint || '').trim();
  if (cleanPublicId) {
    return fetchCloudinaryAssetSigned(cleanPublicId, preferredResourceType);
  }

  return null;
}

function isPdfBuffer(buf: Buffer): boolean {
  return buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GITHUB_USERNAME = 'adityashah01';
const CACHE_TTL_MS = 15 * 60 * 1000;

interface GitHubCacheEntry {
  fetchedAt: number;
  data: {
    profile: {
      login: string;
      name: string | null;
      bio: string | null;
      avatar_url: string;
      html_url: string;
      public_repos: number;
      followers: number;
      following: number;
      location: string | null;
      blog: string | null;
      created_at: string;
    };
    repos: Array<{
      id: number;
      name: string;
      description: string | null;
      html_url: string;
      homepage: string | null;
      language: string | null;
      stargazers_count: number;
      forks_count: number;
      updated_at: string;
      topics: string[];
      fork: boolean;
    }>;
    events: Array<{
      id: string;
      type: string;
      repoName: string;
      created_at: string;
    }>;
  };
}

let githubCache: GitHubCacheEntry | null = null;

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

async function createServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  app.use(cookieParser());
  app.use(express.json({ limit: '256kb' }));

  const contactRateLimiter = createIpRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many contact requests. Please wait a few minutes before sending another message.',
  });
  const visitorPostRateLimiter = createIpRateLimiter({
    windowMs: 60 * 1000,
    max: 30,
    message: 'Too many visitor counter updates from this address.',
  });
  const pdfProxyRateLimiter = createIpRateLimiter({
    windowMs: 60 * 1000,
    max: 40,
    message: 'Too many document requests. Please wait a moment.',
  });
  const githubRateLimiter = createIpRateLimiter({
    windowMs: 60 * 1000,
    max: 30,
    message: 'Too many GitHub API requests. Please wait a moment.',
  });

  // Credentialed CORS guard: reflect explicitly allowed origin only (never wildcard '*')
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    const host = req.headers.host;
    const configuredFront = process.env.FRONTEND_URL?.trim();
    if (origin) {
      try {
        const originHost = new URL(origin).host;
        const allowedFrontHost = configuredFront ? new URL(configuredFront).host : null;
        const forwardedHost = req.headers['x-forwarded-host'];
        const isAllowed =
          originHost === host ||
          (forwardedHost && originHost === forwardedHost) ||
          (allowedFrontHost && originHost === allowedFrontHost) ||
          originHost.endsWith('.run.app') ||
          originHost.endsWith('.googleusercontent.com') ||
          originHost.startsWith('localhost') ||
          originHost.startsWith('127.0.0.1');

        if (isAllowed) {
          res.setHeader('Access-Control-Allow-Origin', origin);
          res.setHeader('Vary', 'Origin');
          res.setHeader('Access-Control-Allow-Credentials', 'true');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With, Authorization');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        }
      } catch {
        // ignore invalid origin header
      }
    }
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    return next();
  });

  // Warm CMS schema & idempotent seed cleanly on startup if DATABASE_URL is configured
  ensureCmsSchemaAndSeed().catch((err) => {
    console.warn('CMS schema initialization deferred:', err instanceof Error ? err.message : err);
  });

  registerAuthRoutes(app);
  registerCmsRoutes(app);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.get('/api/resume/download', async (_req, res) => {
    try {
      const pool = getDbPool();
      let resumeUrl: string | null = null;
      let resumePublicId: string | null = null;
      if (pool) {
        const queryRes = await pool.query<{
          resume_url: string | null;
          resume_public_id: string | null;
        }>('SELECT resume_url, resume_public_id FROM profile WHERE id = 1 LIMIT 1;');
        resumeUrl = queryRes.rows[0]?.resume_url?.trim() || null;
        resumePublicId = queryRes.rows[0]?.resume_public_id?.trim() || null;
      }

      if ((resumeUrl && /^https:\/\//i.test(resumeUrl)) || resumePublicId) {
        const fetched = await fetchRemoteOrSignedCloudinary(resumeUrl, resumePublicId, 'raw');
        if (fetched && isPdfBuffer(fetched.buffer)) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader(
            'Content-Disposition',
            'attachment; filename="Aditya-Raj-Shah-Resume.pdf"',
          );
          res.setHeader('Cache-Control', 'no-store');
          return res.send(fetched.buffer);
        }
      }

      const localPdf = path.resolve(__dirname, 'public/resume.pdf');
      if (fs.existsSync(localPdf)) {
        return res.download(localPdf, 'Aditya-Raj-Shah-Resume.pdf');
      }

      return res.status(404).send('Resume PDF document not found.');
    } catch (err) {
      console.error('Resume download route error:', err);
      const localPdf = path.resolve(__dirname, 'public/resume.pdf');
      if (fs.existsSync(localPdf)) {
        return res.download(localPdf, 'Aditya-Raj-Shah-Resume.pdf');
      }
      return res.status(500).send('Unable to download resume.');
    }
  });

  // Inline PDF Viewer for Resume (opens in browser tab without downloading)
  app.get('/api/resume/view', async (_req, res) => {
    try {
      const pool = getDbPool();
      let resumeUrl: string | null = null;
      let resumePublicId: string | null = null;
      if (pool) {
        const queryRes = await pool.query<{
          resume_url: string | null;
          resume_public_id: string | null;
        }>('SELECT resume_url, resume_public_id FROM profile WHERE id = 1 LIMIT 1;');
        resumeUrl = queryRes.rows[0]?.resume_url?.trim() || null;
        resumePublicId = queryRes.rows[0]?.resume_public_id?.trim() || null;
      }

      if ((resumeUrl && /^https:\/\//i.test(resumeUrl)) || resumePublicId) {
        const fetched = await fetchRemoteOrSignedCloudinary(resumeUrl, resumePublicId, 'raw');
        if (fetched && isPdfBuffer(fetched.buffer)) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader(
            'Content-Disposition',
            'inline; filename="Aditya-Raj-Shah-Resume.pdf"',
          );
          res.setHeader('Cache-Control', 'no-store');
          return res.send(fetched.buffer);
        }
      }

      const localPdf = path.resolve(__dirname, 'public/resume.pdf');
      if (fs.existsSync(localPdf)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline; filename="Aditya-Raj-Shah-Resume.pdf"');
        return res.sendFile(localPdf);
      }

      return res.status(404).send('Resume PDF document not found.');
    } catch (err) {
      console.error('Resume view route error:', err);
      const localPdf = path.resolve(__dirname, 'public/resume.pdf');
      if (fs.existsSync(localPdf)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline; filename="Aditya-Raj-Shah-Resume.pdf"');
        return res.sendFile(localPdf);
      }
      return res.status(500).send('Unable to view resume PDF.');
    }
  });

  // SSRF-hardened PDF Proxy to stream trusted Cloudinary/asset PDFs inline
  app.get('/api/public/pdf-proxy', pdfProxyRateLimiter, async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!rawUrl || !/^https:\/\//i.test(rawUrl)) {
      return res.status(400).send('Invalid or missing HTTPS PDF URL parameter.');
    }

    try {
      const urlCheck = await validateSafeRemoteUrl(rawUrl, {
        allowedHosts: TRUSTED_ASSET_HOSTS,
        allowHttp: false,
      });
      if (!urlCheck.ok) {
        return res.status(403).send(urlCheck.reason);
      }

      const fetched = await fetchRemoteOrSignedCloudinary(urlCheck.url.toString(), null, 'raw');
      if (!fetched) {
        return res.status(502).send('Unable to retrieve trusted PDF document.');
      }

      if (!isPdfBuffer(fetched.buffer)) {
        return res.status(415).send('Remote asset is not a valid PDF document.');
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="document.pdf"');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(fetched.buffer);
    } catch (err) {
      console.error('PDF proxy error:', err);
      return res.status(502).send('Failed to fetch remote document.');
    }
  });

  // Certificate Direct View Endpoint
  app.get('/api/public/certificates/:id/view', pdfProxyRateLimiter, async (req, res) => {
    const certId = Number(req.params.id);
    if (!Number.isInteger(certId) || certId <= 0) {
      return res.status(400).send('Invalid certificate ID.');
    }

    try {
      const pool = getDbPool();
      let fileUrl = '';
      let publicId: string | null = null;
      let assetType = 'image';
      let title = 'Certificate';

      if (pool) {
        const queryRes = await pool.query<{
          certificate_file_url: string;
          cloudinary_public_id: string | null;
          asset_type: string;
          title: string;
        }>(
          'SELECT certificate_file_url, cloudinary_public_id, asset_type, title FROM certificates WHERE id = $1 AND status = $2 LIMIT 1;',
          [certId, 'published'],
        );
        if (queryRes.rows[0]) {
          fileUrl = queryRes.rows[0].certificate_file_url?.trim() || '';
          publicId = queryRes.rows[0].cloudinary_public_id?.trim() || null;
          assetType = queryRes.rows[0].asset_type || 'image';
          title = queryRes.rows[0].title || 'Certificate';
        }
      }

      if (!fileUrl && !publicId) {
        return res.status(404).send('Certificate not found or not published.');
      }

      if (/^https:\/\//i.test(fileUrl) || publicId) {
        const isPdfHint = assetType === 'pdf' || fileUrl.toLowerCase().endsWith('.pdf');
        const fetched = await fetchRemoteOrSignedCloudinary(
          fileUrl,
          publicId,
          isPdfHint ? 'raw' : 'image',
        );
        if (fetched) {
          const isPdf = isPdfHint || isPdfBuffer(fetched.buffer);
          const safeName = title.replace(/[^a-zA-Z0-9_-]/g, '_') || 'certificate';
          res.setHeader(
            'Content-Type',
            isPdf ? 'application/pdf' : (fetched.contentType || 'image/jpeg'),
          );
          res.setHeader('Content-Disposition', `inline; filename="${safeName}.${isPdf ? 'pdf' : 'jpg'}"`);
          return res.send(fetched.buffer);
        }
      }

      const safeRedirect = sanitizeHttpUrl(fileUrl, { allowRelative: true });
      if (!safeRedirect) {
        return res.status(400).send('Invalid certificate file reference.');
      }
      return res.redirect(safeRedirect);
    } catch (err) {
      console.error('Certificate view error:', err);
      return res.status(500).send('Unable to view certificate.');
    }
  });

  // Published Portfolio File View / Download Endpoint
  app.get('/api/public/files/:id/view', pdfProxyRateLimiter, async (req, res) => {
    const fileId = Number(req.params.id);
    if (!Number.isInteger(fileId) || fileId <= 0) {
      return res.status(400).send('Invalid file ID.');
    }

    const asDownload = req.query.download === '1' || req.query.download === 'true';

    try {
      const pool = getDbPool();
      if (!pool) return res.status(503).send('Database unavailable.');
      await ensureCmsSchemaAndSeed();

      const queryRes = await pool.query<{
        title: string;
        file_url: string;
        cloudinary_public_id: string | null;
        asset_type: string;
      }>(
        'SELECT title, file_url, cloudinary_public_id, asset_type FROM portfolio_files WHERE id = $1 AND status = $2 LIMIT 1;',
        [fileId, 'published'],
      );

      const row = queryRes.rows[0];
      if (!row) {
        return res.status(404).send('File not found or not published.');
      }

      const fileUrl = row.file_url?.trim() || '';
      const publicId = row.cloudinary_public_id?.trim() || null;
      const isPdfHint = row.asset_type === 'pdf' || fileUrl.toLowerCase().endsWith('.pdf');

      if (/^https:\/\//i.test(fileUrl) || publicId) {
        const fetched = await fetchRemoteOrSignedCloudinary(
          fileUrl,
          publicId,
          isPdfHint ? 'raw' : 'image',
        );
        if (fetched) {
          const isPdf = isPdfHint || isPdfBuffer(fetched.buffer);
          const safeName = row.title.replace(/[^a-zA-Z0-9_-]/g, '_') || 'document';
          const ext = isPdf ? 'pdf' : 'jpg';
          res.setHeader(
            'Content-Type',
            isPdf ? 'application/pdf' : (fetched.contentType || 'image/jpeg'),
          );
          res.setHeader(
            'Content-Disposition',
            `${asDownload ? 'attachment' : 'inline'}; filename="${safeName}.${ext}"`,
          );
          res.setHeader('Cache-Control', 'no-store');
          return res.send(fetched.buffer);
        }
      }

      const safeRedirect = sanitizeHttpUrl(fileUrl, { allowRelative: true });
      if (!safeRedirect) {
        return res.status(400).send('Invalid file reference.');
      }
      return res.redirect(safeRedirect);
    } catch (err) {
      console.error('Public file view error:', err);
      return res.status(500).send('Unable to open file.');
    }
  });

  app.get('/api/visitors', async (req, res) => {
    try {
      const cookieSid =
        typeof req.cookies?.[VISITOR_COOKIE_NAME] === 'string'
          ? req.cookies[VISITOR_COOKIE_NAME].trim()
          : '';
      const querySid = typeof req.query.sessionId === 'string' ? req.query.sessionId.trim() : '';
      const sessionId = isValidVisitorSessionId(cookieSid)
        ? cookieSid
        : isValidVisitorSessionId(querySid)
          ? querySid
          : null;

      const result = await getVisitorCount(sessionId);
      if (!result.configured) {
        return res.status(503).json(result);
      }
      return res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to fetch visitor count.';
      return res.status(503).json({
        configured: false,
        count: null,
        assignedNumber: null,
        error: message,
      });
    }
  });

  app.post('/api/visitors', visitorPostRateLimiter, async (req, res) => {
    const cookieSid =
      typeof req.cookies?.[VISITOR_COOKIE_NAME] === 'string'
        ? req.cookies[VISITOR_COOKIE_NAME].trim()
        : '';
    const body = req.body as Record<string, unknown> | undefined;
    const rawSessionId = body && typeof body === 'object' ? body.sessionId : undefined;
    const bodySid = typeof rawSessionId === 'string' ? rawSessionId.trim() : '';

    // Server-side HttpOnly visitor cookie takes precedence so refresh/storage clears never inflate count
    const sessionId = isValidVisitorSessionId(cookieSid)
      ? cookieSid
      : isValidVisitorSessionId(bodySid)
        ? bodySid
        : '';

    if (!isValidVisitorSessionId(sessionId)) {
      return res.status(400).json({ error: 'Invalid visitor session identifier.' });
    }

    try {
      const result = await incrementVisitorCount(sessionId);
      if (!result.configured) {
        return res.status(503).json(result);
      }
      setVisitorCookie(req, res, sessionId);
      return res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to update visitor count.';
      return res.status(503).json({
        configured: false,
        count: null,
        assignedNumber: null,
        error: message,
      });
    }
  });

  app.get('/api/visitors/live-query', async (_req, res) => {
    try {
      const result = await createSealedVisitorQuery();
      return res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to seal live query.';
      return res.status(503).json({ configured: false, url: null, sealedQuery: null, error: message });
    }
  });

  app.get('/api/visitors/stream', async (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: unknown) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const initial = await getVisitorCount();
      sendEvent({
        configured: initial.configured,
        count: initial.count,
        updatedAt: initial.updatedAt ?? null,
      });
    } catch {
      sendEvent({ configured: false, count: null, updatedAt: null });
    }

    const unsubscribe = subscribeVisitorUpdates((payload) => {
      sendEvent({
        configured: true,
        count: payload.count,
        updatedAt: payload.updatedAt,
      });
    });

    const keepAlive = setInterval(() => {
      res.write(': ping\n\n');
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      unsubscribe();
      res.end();
    });
  });

  app.get('/api/github', githubRateLimiter, async (_req, res) => {
    try {
      const now = Date.now();
      if (githubCache && now - githubCache.fetchedAt < CACHE_TTL_MS) {
        return res.json({
          ...githubCache.data,
          cached: true,
          fetchedAt: new Date(githubCache.fetchedAt).toISOString(),
        });
      }

      const headers: Record<string, string> = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'aditya-dev-portfolio',
      };
      if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
      }

      const [profileRes, reposRes, eventsRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { headers }),
        fetch(
          `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12&type=owner`,
          { headers },
        ),
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=6`, {
          headers,
        }),
      ]);

      if (!profileRes.ok) {
        const rateRemaining = profileRes.headers.get('x-ratelimit-remaining');
        if (githubCache) {
          return res.json({
            ...githubCache.data,
            cached: true,
            stale: true,
            fetchedAt: new Date(githubCache.fetchedAt).toISOString(),
          });
        }
        return res.status(profileRes.status === 403 ? 429 : 502).json({
          error:
            rateRemaining === '0'
              ? 'GitHub API rate limit reached. Showing local project records until reset.'
              : 'Unable to reach GitHub API at this moment.',
        });
      }

      const profileRaw = (await profileRes.json()) as GitHubCacheEntry['data']['profile'];
      const reposRaw = reposRes.ok
        ? ((await reposRes.json()) as GitHubCacheEntry['data']['repos'])
        : [];
      const eventsRaw = eventsRes.ok
        ? ((await eventsRes.json()) as Array<{
            id: string;
            type: string;
            repo?: { name?: string };
            created_at: string;
          }>)
        : [];

      const sanitized: GitHubCacheEntry['data'] = {
        profile: {
          login: profileRaw.login,
          name: profileRaw.name,
          bio: profileRaw.bio,
          avatar_url: profileRaw.avatar_url,
          html_url: profileRaw.html_url,
          public_repos: profileRaw.public_repos,
          followers: profileRaw.followers,
          following: profileRaw.following,
          location: profileRaw.location,
          blog: profileRaw.blog,
          created_at: profileRaw.created_at,
        },
        repos: Array.isArray(reposRaw)
          ? reposRaw.map((repo) => ({
              id: repo.id,
              name: repo.name,
              description: repo.description,
              html_url: repo.html_url,
              homepage: repo.homepage,
              language: repo.language,
              stargazers_count: repo.stargazers_count,
              forks_count: repo.forks_count,
              updated_at: repo.updated_at,
              topics: Array.isArray(repo.topics) ? repo.topics : [],
              fork: Boolean(repo.fork),
            }))
          : [],
        events: Array.isArray(eventsRaw)
          ? eventsRaw.map((ev) => ({
              id: ev.id,
              type: ev.type,
              repoName: ev.repo?.name ?? GITHUB_USERNAME,
              created_at: ev.created_at,
            }))
          : [],
      };

      githubCache = {
        fetchedAt: now,
        data: sanitized,
      };

      return res.json({
        ...sanitized,
        cached: false,
        fetchedAt: new Date(now).toISOString(),
      });
    } catch {
      if (githubCache) {
        return res.json({
          ...githubCache.data,
          cached: true,
          stale: true,
          fetchedAt: new Date(githubCache.fetchedAt).toISOString(),
        });
      }
      return res.status(503).json({
        error: 'Network error while contacting GitHub public API.',
      });
    }
  });

  app.post('/api/contact', contactRateLimiter, async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Invalid request payload.' });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ error: 'Name must be between 2 and 100 characters.' });
    }
    if (!isValidEmail(email) || email.length > 160) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (subject.length < 2 || subject.length > 160) {
      return res.status(400).json({ error: 'Subject must be between 2 and 160 characters.' });
    }
    if (message.length < 10 || message.length > 3000) {
      return res.status(400).json({ error: 'Message must be between 10 and 3000 characters.' });
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || 'adityaraj.shh@gmail.com';

    if (resendKey) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Aditya Raj Shah Portfolio <onboarding@resend.dev>',
            to: [toEmail],
            reply_to: email,
            subject: `[</Aditya>] ${subject}`,
            text: `From: ${name} (${email})\n\n${message}`,
          }),
        });

        if (!resendRes.ok) {
          return res.status(502).json({
            error: 'Email delivery service returned an error. You can email adityaraj.shh@gmail.com directly.',
          });
        }

        return res.json({
          ok: true,
          delivery: 'resend',
          timestamp: new Date().toISOString(),
        });
      } catch {
        return res.status(502).json({
          error: 'Could not reach email service. Please try direct email.',
        });
      }
    }

    return res.json({
      ok: true,
      delivery: 'validated',
      recipient: toEmail,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/robots.txt', (_req, res) => {
    const baseUrl = (process.env.APP_URL || 'https://adityarajshah.com.np').replace(/\/+$/, '');
    res.type('text/plain');
    res.send(
      `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`,
    );
  });

  app.get('/sitemap.xml', async (_req, res) => {
    const baseUrl = (process.env.APP_URL || 'https://adityarajshah.com.np').replace(/\/+$/, '');
    const projectSlugs = await getPublishedProjectSlugs();
    const routes = [
      '/',
      '/about',
      '/projects',
      '/mini-projects',
      ...projectSlugs.map((slug) => `/projects/${slug}`),
      '/skills',
      '/education',
      '/certificates',
      '/experience',
      '/contact',
      '/resume',
      '/terminal',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${baseUrl}${r}</loc></url>`).join('\n')}
</urlset>`;
    res.type('application/xml');
    res.send(xml);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`</Aditya> server listening on http://localhost:${port}`);
  });
}

createServer();
