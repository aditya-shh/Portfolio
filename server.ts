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
import { ensureCmsSchemaAndSeed } from './src/server/cmsSchema.ts';
import { getDbPool } from './src/server/db.ts';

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
  app.use(cookieParser());
  app.use(express.json({ limit: '256kb' }));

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
      if (pool) {
        const queryRes = await pool.query<{ resume_url: string | null }>(
          'SELECT resume_url FROM profile WHERE id = 1 LIMIT 1;',
        );
        resumeUrl = queryRes.rows[0]?.resume_url?.trim() || null;
      }

      if (resumeUrl && /^https?:\/\//i.test(resumeUrl)) {
        const remoteRes = await fetch(resumeUrl);
        if (remoteRes.ok) {
          const buffer = Buffer.from(await remoteRes.arrayBuffer());
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader(
            'Content-Disposition',
            'attachment; filename="Aditya-Raj-Shah-Resume.pdf"',
          );
          return res.send(buffer);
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

  app.get('/api/visitors', async (_req, res) => {
    try {
      const result = await getVisitorCount();
      return res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to fetch visitor count.';
      return res.status(503).json({ configured: false, count: null, error: message });
    }
  });

  app.post('/api/visitors', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const rawSessionId = body && typeof body === 'object' ? body.sessionId : undefined;
    const sessionId = typeof rawSessionId === 'string' ? rawSessionId.trim() : '';

    if (!isValidVisitorSessionId(sessionId)) {
      return res.status(400).json({ error: 'Invalid visitor session identifier.' });
    }

    try {
      const result = await incrementVisitorCount(sessionId);
      return res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to update visitor count.';
      return res.status(503).json({ configured: false, count: null, error: message });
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

  app.get('/api/github', async (_req, res) => {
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

  app.post('/api/contact', async (req, res) => {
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
    const baseUrl = process.env.APP_URL || 'https://adityarajshah.com.np';
    res.type('text/plain');
    res.send(`User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', async (_req, res) => {
    const baseUrl = process.env.APP_URL || 'https://adityarajshah.com.np';
    const projectSlugs = await getPublishedProjectSlugs();
    const routes = [
      '/',
      '/about',
      '/projects',
      ...projectSlugs.map((slug) => `/projects/${slug}`),
      '/skills',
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
