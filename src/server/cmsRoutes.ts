import multer from 'multer';
import type { Express, Response } from 'express';
import { getDbPool } from './db.ts';
import {
  ensureCmsSchemaAndSeed,
  sanitizeHttpUrl,
  VALID_LEARNING_STATUSES,
  VALID_PUBLISH_STATUSES,
  VALID_SKILL_CATEGORIES,
  type PublishStatus,
} from './cmsSchema.ts';
import {
  logAdminActivity,
  requireAdmin,
  requireCsrfHeader,
  type AdminRequest,
} from './auth.ts';
import {
  deleteFromCloudinary,
  fetchCloudinaryAssetSigned,
  isCloudinaryConfigured,
  listCloudinaryFiles,
  pingCloudinary,
  uploadBufferToCloudinary,
} from './cloudinary.ts';

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max upload
    files: 1,
  },
});

let publicPortfolioCache: {
  payload: Record<string, unknown>;
  updatedAt: string;
} | null = null;

export function invalidatePublicCache(): void {
  publicPortfolioCache = null;
}

function asString(value: unknown, maxLen = 5000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function asStringArray(value: unknown, maxItems = 50, maxLen = 300): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item.trim().slice(0, maxLen) : ''))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function asStatus(value: unknown, fallback: PublishStatus = 'draft'): PublishStatus {
  if (typeof value === 'string' && (VALID_PUBLISH_STATUSES as readonly string[]).includes(value)) {
    return value as PublishStatus;
  }
  return fallback;
}

function asSlug(raw: unknown, fallbackPrefix = 'item'): string {
  const str = asString(raw, 140)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return str || `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function parsePositiveId(raw: string | undefined): number | null {
  if (!raw) return null;
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

async function fetchPublicPortfolioPayload(): Promise<{
  payload: Record<string, unknown>;
  updatedAt: string;
}> {
  if (publicPortfolioCache) {
    return publicPortfolioCache;
  }

  const pool = getDbPool();
  if (!pool) {
    throw new Error('Database is not configured.');
  }

  await ensureCmsSchemaAndSeed();

  const [
    profileRes,
    educationRes,
    skillsRes,
    certificatesRes,
    projectsRes,
    experienceRes,
    achievementsRes,
    socialRes,
    filesRes,
  ] = await Promise.all([
    pool.query('SELECT * FROM profile WHERE id = 1 LIMIT 1;'),
    pool.query(
      `SELECT * FROM education WHERE status = 'published' ORDER BY display_order ASC, id ASC;`,
    ),
    pool.query(
      `SELECT * FROM skills WHERE status = 'published' ORDER BY display_order ASC, id ASC;`,
    ),
    pool.query(
      `SELECT * FROM certificates WHERE status = 'published' ORDER BY display_order ASC, id ASC;`,
    ),
    pool.query(
      `SELECT * FROM projects WHERE status = 'published' ORDER BY display_order ASC, id ASC;`,
    ),
    pool.query(
      `SELECT * FROM experience WHERE status = 'published' ORDER BY display_order ASC, id ASC;`,
    ),
    pool.query(
      `SELECT * FROM achievements WHERE status = 'published' ORDER BY display_order ASC, id ASC;`,
    ),
    pool.query(
      `SELECT * FROM social_links WHERE status = 'published' ORDER BY display_order ASC, id ASC;`,
    ),
    pool.query(
      `SELECT * FROM portfolio_files WHERE status = 'published' ORDER BY display_order ASC, id ASC;`,
    ),
  ]);

  const updatedAt = new Date().toISOString();
  const payload = {
    profile: profileRes.rows[0] ?? null,
    education: educationRes.rows,
    skills: skillsRes.rows,
    certificates: certificatesRes.rows,
    projects: projectsRes.rows,
    experience: experienceRes.rows,
    achievements: achievementsRes.rows,
    socialLinks: socialRes.rows,
    files: filesRes.rows,
    updatedAt,
  };

  publicPortfolioCache = { payload, updatedAt };
  return publicPortfolioCache;
}

export async function getPublishedProjectSlugs(): Promise<string[]> {
  const pool = getDbPool();
  if (!pool) return [];
  try {
    await ensureCmsSchemaAndSeed();
    const res = await pool.query<{ slug: string }>(
      `SELECT slug FROM projects WHERE status = 'published' ORDER BY display_order ASC, id ASC;`,
    );
    return res.rows.map((r) => r.slug);
  } catch {
    return [];
  }
}

export function registerCmsRoutes(app: Express): void {
  // =========================================================================
  // PUBLIC PORTFOLIO ROUTES (Strictly status = 'published')
  // =========================================================================

  app.get('/api/public/portfolio', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      res.setHeader('Cache-Control', 'no-cache');
      return res.json(payload);
    } catch (err) {
      console.error('Failed to load public portfolio:', err);
      return res.status(503).json({ error: 'Unable to load portfolio content.' });
    }
  });

  app.get('/api/public/profile', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      return res.json({ item: payload.profile });
    } catch {
      return res.status(503).json({ error: 'Unable to load profile.' });
    }
  });

  app.get('/api/public/education', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      return res.json({ items: payload.education });
    } catch {
      return res.status(503).json({ error: 'Unable to load education records.' });
    }
  });

  app.get('/api/public/skills', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      return res.json({ items: payload.skills });
    } catch {
      return res.status(503).json({ error: 'Unable to load skills.' });
    }
  });

  app.get('/api/public/certificates', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      return res.json({ items: payload.certificates });
    } catch {
      return res.status(503).json({ error: 'Unable to load certificates.' });
    }
  });

  app.get('/api/public/projects', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      return res.json({ items: payload.projects });
    } catch {
      return res.status(503).json({ error: 'Unable to load projects.' });
    }
  });

  app.get('/api/public/projects/:slug', async (req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });
    try {
      await ensureCmsSchemaAndSeed();
      const result = await pool.query(
        `SELECT * FROM projects WHERE slug = $1 AND status = 'published' LIMIT 1;`,
        [asString(req.params.slug, 140)],
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      return res.json({ item: result.rows[0] });
    } catch {
      return res.status(503).json({ error: 'Unable to load project details.' });
    }
  });

  app.get('/api/public/experience', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      return res.json({ items: payload.experience });
    } catch {
      return res.status(503).json({ error: 'Unable to load experience records.' });
    }
  });

  app.get('/api/public/achievements', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      return res.json({ items: payload.achievements });
    } catch {
      return res.status(503).json({ error: 'Unable to load achievements.' });
    }
  });

  app.get('/api/public/social-links', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      return res.json({ items: payload.socialLinks });
    } catch {
      return res.status(503).json({ error: 'Unable to load social links.' });
    }
  });

  app.get('/api/public/files', async (_req, res) => {
    try {
      const { payload } = await fetchPublicPortfolioPayload();
      return res.json({ items: payload.files ?? [] });
    } catch {
      return res.status(503).json({ error: 'Unable to load published files.' });
    }
  });

  // =========================================================================
  // PROTECTED OWNER ADMIN API ROUTES
  // =========================================================================

  app.use('/api/admin', requireCsrfHeader, requireAdmin);

  // Overview analytics & recent audit logs
  app.get('/api/admin/overview', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    try {
      await ensureCmsSchemaAndSeed();
      const [
        projectsRes,
        skillsRes,
        certsRes,
        eduRes,
        expRes,
        achRes,
        socialRes,
        filesRes,
        visitorsRes,
        logsRes,
        cloudinaryStatus,
      ] = await Promise.all([
        pool.query<{ status: string; count: string }>(
          'SELECT status, COUNT(*)::text AS count FROM projects GROUP BY status;',
        ),
        pool.query<{ status: string; count: string }>(
          'SELECT status, COUNT(*)::text AS count FROM skills GROUP BY status;',
        ),
        pool.query<{ status: string; count: string }>(
          'SELECT status, COUNT(*)::text AS count FROM certificates GROUP BY status;',
        ),
        pool.query<{ status: string; count: string }>(
          'SELECT status, COUNT(*)::text AS count FROM education GROUP BY status;',
        ),
        pool.query<{ status: string; count: string }>(
          'SELECT status, COUNT(*)::text AS count FROM experience GROUP BY status;',
        ),
        pool.query<{ status: string; count: string }>(
          'SELECT status, COUNT(*)::text AS count FROM achievements GROUP BY status;',
        ),
        pool.query<{ status: string; count: string }>(
          'SELECT status, COUNT(*)::text AS count FROM social_links GROUP BY status;',
        ),
        pool.query<{ status: string; count: string }>(
          'SELECT status, COUNT(*)::text AS count FROM portfolio_files GROUP BY status;',
        ),
        pool.query<{ total_count: string }>(
          'SELECT total_count FROM site_visitors WHERE id = $1 LIMIT 1;',
          ['main'],
        ).catch(() => ({ rows: [{ total_count: '0' }] })),
        pool.query(
          `SELECT id, action, entity_type, entity_id, description, created_at
           FROM admin_activity_logs
           ORDER BY created_at DESC
           LIMIT 10;`,
        ),
        pingCloudinary(),
      ]);

      const countBy = (rows: Array<{ status: string; count: string }>, target: string) =>
        rows
          .filter((r) => r.status === target)
          .reduce((acc, r) => acc + Number(r.count || 0), 0);

      const totalDrafts =
        countBy(projectsRes.rows, 'draft') +
        countBy(skillsRes.rows, 'draft') +
        countBy(certsRes.rows, 'draft') +
        countBy(eduRes.rows, 'draft') +
        countBy(expRes.rows, 'draft') +
        countBy(achRes.rows, 'draft') +
        countBy(socialRes.rows, 'draft') +
        countBy(filesRes.rows, 'draft');

      return res.json({
        counts: {
          publishedProjects: countBy(projectsRes.rows, 'published'),
          publishedSkills: countBy(skillsRes.rows, 'published'),
          publishedCertificates: countBy(certsRes.rows, 'published'),
          publishedEducation: countBy(eduRes.rows, 'published'),
          publishedExperience: countBy(expRes.rows, 'published'),
          publishedAchievements: countBy(achRes.rows, 'published'),
          publishedSocialLinks: countBy(socialRes.rows, 'published'),
          publishedFiles: countBy(filesRes.rows, 'published'),
          draftItems: totalDrafts,
          totalVisitors: Number(visitorsRes.rows[0]?.total_count ?? 0),
        },
        integrations: {
          databaseConnected: true,
          cloudinaryConfigured: isCloudinaryConfigured(),
          cloudinaryConnected: cloudinaryStatus.connected,
          cloudinaryCloudName: cloudinaryStatus.cloudName,
        },
        recentActivity: logsRes.rows,
      });
    } catch (err) {
      console.error('Admin overview failed:', err);
      return res.status(500).json({ error: 'Unable to load dashboard overview.' });
    }
  });

  // Paginated activity history
  app.get('/api/admin/activity', async (req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(5, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;

    try {
      await ensureCmsSchemaAndSeed();
      const [itemsRes, countRes] = await Promise.all([
        pool.query(
          `SELECT id, admin_id, action, entity_type, entity_id, description, created_at
           FROM admin_activity_logs
           ORDER BY created_at DESC
           LIMIT $1 OFFSET $2;`,
          [limit, offset],
        ),
        pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM admin_activity_logs;'),
      ]);

      return res.json({
        items: itemsRes.rows,
        total: Number(countRes.rows[0]?.count ?? 0),
        page,
        limit,
      });
    } catch {
      return res.status(500).json({ error: 'Unable to load activity logs.' });
    }
  });

  // Cloudinary Upload / Delete
  app.post('/api/admin/upload', (req: AdminRequest, res: Response) => {
    uploadMiddleware.single('file')(req, res, async (multerErr) => {
      if (multerErr) {
        return res.status(400).json({
          error:
            multerErr instanceof multer.MulterError && multerErr.code === 'LIMIT_FILE_SIZE'
              ? 'File exceeds maximum 5 MB upload limit.'
              : multerErr.message || 'Invalid file upload request.',
        });
      }

      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: 'No file attached in request.' });
      }

      const folder = asString(req.body?.folder, 60) || 'uploads';

      try {
        const uploaded = await uploadBufferToCloudinary(
          file.buffer,
          file.mimetype,
          file.originalname,
          folder,
        );

        await logAdminActivity(
          req.admin?.id ?? null,
          'UPLOAD',
          'media',
          uploaded.publicId,
          `Uploaded ${uploaded.assetType} asset (${file.originalname})`,
        );

        return res.status(201).json(uploaded);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed.';
        const status = message.includes('not configured') ? 503 : 400;
        return res.status(status).json({ error: message });
      }
    });
  });

  app.delete('/api/admin/upload', async (req: AdminRequest, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const publicId = asString(body?.publicId, 240);
    const resourceType = body?.resourceType === 'raw' ? 'raw' : 'image';

    if (!publicId) {
      return res.status(400).json({ error: 'publicId is required.' });
    }
    if (!publicId.startsWith('aditya-portfolio/')) {
      return res.status(403).json({ error: 'Access denied for asset outside portfolio folder.' });
    }

    const ok = await deleteFromCloudinary(publicId, resourceType);
    await logAdminActivity(
      req.admin?.id ?? null,
      'DELETE_MEDIA',
      'media',
      publicId,
      `Deleted uploaded asset ${publicId}`,
    );
    return res.json({ ok });
  });

  // =========================================================================
  // CLOUDINARY & PORTFOLIO FILES REGISTRY
  // =========================================================================

  app.get('/api/admin/files', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    try {
      await ensureCmsSchemaAndSeed();
      const [
        cloudListing,
        portfolioFilesRes,
        profileRes,
        certsRes,
        projectsRes,
        skillsRes,
        achRes,
      ] = await Promise.all([
        listCloudinaryFiles('aditya-portfolio/'),
        pool.query('SELECT * FROM portfolio_files ORDER BY display_order ASC, id DESC;'),
        pool.query<{
          profile_image_public_id: string | null;
          resume_public_id: string | null;
        }>('SELECT profile_image_public_id, resume_public_id FROM profile WHERE id = 1 LIMIT 1;'),
        pool.query<{ id: number; title: string; cloudinary_public_id: string | null }>(
          'SELECT id, title, cloudinary_public_id FROM certificates WHERE cloudinary_public_id IS NOT NULL;',
        ),
        pool.query<{ id: number; title: string; cloudinary_public_id: string | null }>(
          'SELECT id, title, cloudinary_public_id FROM projects WHERE cloudinary_public_id IS NOT NULL;',
        ),
        pool.query<{ id: number; name: string; logo_public_id: string | null }>(
          'SELECT id, name, logo_public_id FROM skills WHERE logo_public_id IS NOT NULL;',
        ),
        pool.query<{ id: number; title: string; cloudinary_public_id: string | null }>(
          'SELECT id, title, cloudinary_public_id FROM achievements WHERE cloudinary_public_id IS NOT NULL;',
        ),
      ]);

      const profileRow = profileRes.rows[0];
      const portfolioFiles = portfolioFilesRes.rows as Array<{
        id: number;
        title: string;
        cloudinary_public_id: string | null;
        status: string;
      }>;

      const cloudinaryFiles = cloudListing.items.map((asset) => {
        const attachedTo: string[] = [];
        if (profileRow?.profile_image_public_id === asset.publicId) {
          attachedTo.push('Profile Photo');
        }
        if (profileRow?.resume_public_id === asset.publicId) {
          attachedTo.push('Active Resume PDF');
        }
        for (const c of certsRes.rows) {
          if (c.cloudinary_public_id === asset.publicId) {
            attachedTo.push(`Certificate: ${c.title}`);
          }
        }
        for (const p of projectsRes.rows) {
          if (p.cloudinary_public_id === asset.publicId) {
            attachedTo.push(`Project: ${p.title}`);
          }
        }
        for (const s of skillsRes.rows) {
          if (s.logo_public_id === asset.publicId) {
            attachedTo.push(`Skill: ${s.name}`);
          }
        }
        for (const a of achRes.rows) {
          if (a.cloudinary_public_id === asset.publicId) {
            attachedTo.push(`Achievement: ${a.title}`);
          }
        }
        const matchedFile = portfolioFiles.find((f) => f.cloudinary_public_id === asset.publicId);
        if (matchedFile) {
          attachedTo.push(`Shared File (${matchedFile.status}): ${matchedFile.title}`);
        }

        return {
          ...asset,
          attachedTo,
          publishedFileId: matchedFile ? matchedFile.id : null,
        };
      });

      const totalBytes = cloudinaryFiles.reduce((acc, f) => acc + (f.bytes || 0), 0);

      return res.json({
        cloudinary: {
          configured: isCloudinaryConfigured(),
          connected: cloudListing.connected,
          cloudName: cloudListing.cloudName,
          totalFiles: cloudinaryFiles.length,
          totalBytes,
        },
        cloudinaryFiles,
        portfolioFiles: portfolioFilesRes.rows,
      });
    } catch (err) {
      console.error('Failed to load Cloudinary/portfolio files:', err);
      return res.status(500).json({ error: 'Unable to load files from Cloudinary and database.' });
    }
  });

  app.get('/api/admin/files/preview', async (req, res) => {
    const publicId = asString(req.query.publicId, 260);
    const resourceType = req.query.resourceType === 'raw' ? 'raw' : 'image';
    if (!publicId || !publicId.startsWith('aditya-portfolio/')) {
      return res.status(403).json({ error: 'Invalid or unauthorized Cloudinary asset identifier.' });
    }

    const fetched = await fetchCloudinaryAssetSigned(publicId, resourceType);
    if (!fetched) {
      return res.status(404).json({ error: 'Asset could not be retrieved from Cloudinary.' });
    }

    const isPdf =
      resourceType === 'raw' ||
      publicId.toLowerCase().endsWith('.pdf') ||
      fetched.buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    res.setHeader('Content-Type', isPdf ? 'application/pdf' : (fetched.contentType || 'image/jpeg'));
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(fetched.buffer);
  });

  app.post('/api/admin/files', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const title = asString(b.title, 200);
    const fileUrl = sanitizeHttpUrl(b.file_url, { allowRelative: true });
    if (!title || !fileUrl) {
      return res.status(400).json({ error: 'Title and valid file URL are required.' });
    }

    await ensureCmsSchemaAndSeed();
    const maxOrder = await pool.query<{ next: number }>(
      'SELECT COALESCE(MAX(display_order), 0) + 1 AS next FROM portfolio_files;',
    );
    const status = asStatus(b.status, 'published');
    const assetType = b.asset_type === 'image' ? 'image' : 'pdf';
    const fileSizeBytes = Number.isFinite(Number(b.file_size_bytes))
      ? Math.max(0, Math.round(Number(b.file_size_bytes)))
      : 0;

    const inserted = await pool.query(
      `INSERT INTO portfolio_files (
        title, description, category, file_url, cloudinary_public_id,
        asset_type, file_size_bytes, display_order, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;`,
      [
        title,
        asString(b.description, 2000),
        asString(b.category, 80) || 'Document',
        fileUrl,
        asString(b.cloudinary_public_id, 240) || null,
        assetType,
        fileSizeBytes,
        Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : maxOrder.rows[0].next,
        status,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'CREATE',
      'portfolio_files',
      inserted.rows[0].id,
      `Added portfolio file "${title}" (${status})`,
    );
    return res.status(201).json({ item: inserted.rows[0] });
  });

  app.put('/api/admin/files/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid file ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const title = asString(b.title, 200);
    const fileUrl = sanitizeHttpUrl(b.file_url, { allowRelative: true });
    if (!title || !fileUrl) {
      return res.status(400).json({ error: 'Title and valid file URL are required.' });
    }

    const updated = await pool.query(
      `UPDATE portfolio_files SET
        title = $1, description = $2, category = $3, file_url = $4,
        cloudinary_public_id = $5, asset_type = $6, status = $7, updated_at = NOW()
      WHERE id = $8 RETURNING *;`,
      [
        title,
        asString(b.description, 2000),
        asString(b.category, 80) || 'Document',
        fileUrl,
        asString(b.cloudinary_public_id, 240) || null,
        b.asset_type === 'image' ? 'image' : 'pdf',
        asStatus(b.status, 'published'),
        id,
      ],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'File record not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'UPDATE',
      'portfolio_files',
      id,
      `Updated portfolio file "${title}"`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.patch('/api/admin/files/:id/status', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid file ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const status = asStatus((req.body as Record<string, unknown>)?.status);
    const updated = await pool.query(
      'UPDATE portfolio_files SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *;',
      [status, id],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'File record not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      status.toUpperCase(),
      'portfolio_files',
      id,
      `Changed file "${updated.rows[0].title}" status to ${status}`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.delete('/api/admin/files/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid file ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const deleteCloud = req.query.deleteCloudinary === '1';
    const deleted = await pool.query<{
      title: string;
      cloudinary_public_id: string | null;
      asset_type: string;
    }>('DELETE FROM portfolio_files WHERE id = $1 RETURNING title, cloudinary_public_id, asset_type;', [
      id,
    ]);
    if (deleted.rows.length === 0) return res.status(404).json({ error: 'File record not found.' });

    if (deleteCloud && deleted.rows[0].cloudinary_public_id) {
      void deleteFromCloudinary(
        deleted.rows[0].cloudinary_public_id,
        deleted.rows[0].asset_type === 'pdf' ? 'raw' : 'image',
      );
    }

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'DELETE',
      'portfolio_files',
      id,
      `Removed file record "${deleted.rows[0].title}"`,
    );
    return res.json({ ok: true });
  });

  // =========================================================================
  // PROFILE MANAGEMENT
  // =========================================================================

  app.get('/api/admin/profile', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });
    try {
      await ensureCmsSchemaAndSeed();
      const result = await pool.query('SELECT * FROM profile WHERE id = 1 LIMIT 1;');
      return res.json({ item: result.rows[0] ?? null });
    } catch {
      return res.status(500).json({ error: 'Failed to load profile.' });
    }
  });

  app.put('/api/admin/profile', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const fullName = asString(b.full_name, 140);
    if (!fullName) {
      return res.status(400).json({ error: 'Full name is required.' });
    }

    const website = sanitizeHttpUrl(b.website) || '';
    const profileImageUrl = sanitizeHttpUrl(b.profile_image_url, { allowRelative: true });
    const resumeUrl = sanitizeHttpUrl(b.resume_url, { allowRelative: true });

    try {
      await ensureCmsSchemaAndSeed();
      const prev = await pool.query<{
        profile_image_public_id: string | null;
        resume_public_id: string | null;
      }>('SELECT profile_image_public_id, resume_public_id FROM profile WHERE id = 1;');

      const nextImgPublicId = asString(b.profile_image_public_id, 240) || null;
      const nextResumePublicId = asString(b.resume_public_id, 240) || null;

      if (
        prev.rows[0]?.profile_image_public_id &&
        prev.rows[0].profile_image_public_id !== nextImgPublicId
      ) {
        void deleteFromCloudinary(prev.rows[0].profile_image_public_id, 'image');
      }
      if (
        prev.rows[0]?.resume_public_id &&
        prev.rows[0].resume_public_id !== nextResumePublicId
      ) {
        void deleteFromCloudinary(prev.rows[0].resume_public_id, 'raw');
      }

      const updated = await pool.query(
        `UPDATE profile SET
          full_name = $1,
          brand = $2,
          signature = $3,
          headline = $4,
          role = $5,
          learning_focus = $6,
          subtitle = $7,
          education_short = $8,
          location = $9,
          email = $10,
          phone = $11,
          website = $12,
          github_username = $13,
          bio = $14,
          hero_intro = $15,
          about_text = $16,
          profile_image_url = $17,
          profile_image_public_id = $18,
          resume_url = $19,
          resume_public_id = $20,
          interests = $21::jsonb,
          learning_goals = $22::jsonb,
          philosophy = $23::jsonb,
          updated_at = NOW()
        WHERE id = 1
        RETURNING *;`,
        [
          fullName,
          asString(b.brand, 60) || '</Aditya>',
          asString(b.signature, 30) || '</AS>',
          asString(b.headline, 240),
          asString(b.role, 160),
          asString(b.learning_focus, 160),
          asString(b.subtitle, 200),
          asString(b.education_short, 160),
          asString(b.location, 160),
          asString(b.email, 160),
          asString(b.phone, 60),
          website,
          asString(b.github_username, 80),
          asString(b.bio, 3000),
          asString(b.hero_intro, 2000),
          asString(b.about_text, 4000),
          profileImageUrl,
          nextImgPublicId,
          resumeUrl,
          nextResumePublicId,
          JSON.stringify(asStringArray(b.interests, 20, 240)),
          JSON.stringify(asStringArray(b.learning_goals, 20, 240)),
          JSON.stringify(asStringArray(b.philosophy, 20, 360)),
        ],
      );

      invalidatePublicCache();
      await logAdminActivity(
        req.admin?.id ?? null,
        'UPDATE',
        'profile',
        1,
        `Updated portfolio profile (${fullName})`,
      );

      return res.json({ item: updated.rows[0] });
    } catch (err) {
      console.error('Profile update failed:', err);
      return res.status(500).json({ error: 'Unable to update profile.' });
    }
  });

  app.patch('/api/admin/profile/resume', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const resumeUrl = sanitizeHttpUrl(b.resume_url, { allowRelative: true });
    const nextResumePublicId = asString(b.resume_public_id, 240) || null;
    const deletePrevious = b.deletePrevious !== false;

    try {
      await ensureCmsSchemaAndSeed();
      const prev = await pool.query<{ resume_public_id: string | null }>(
        'SELECT resume_public_id FROM profile WHERE id = 1;',
      );

      if (
        deletePrevious &&
        prev.rows[0]?.resume_public_id &&
        prev.rows[0].resume_public_id !== nextResumePublicId
      ) {
        void deleteFromCloudinary(prev.rows[0].resume_public_id, 'raw');
      }

      const updated = await pool.query(
        `UPDATE profile SET
          resume_url = $1,
          resume_public_id = $2,
          updated_at = NOW()
        WHERE id = 1
        RETURNING *;`,
        [resumeUrl, nextResumePublicId],
      );

      invalidatePublicCache();
      await logAdminActivity(
        req.admin?.id ?? null,
        'UPDATE_RESUME',
        'profile',
        1,
        resumeUrl ? `Updated resume PDF (${nextResumePublicId || resumeUrl})` : 'Cleared active resume PDF',
      );
      return res.json({ item: updated.rows[0] });
    } catch (err) {
      console.error('Resume update failed:', err);
      return res.status(500).json({ error: 'Unable to update resume settings.' });
    }
  });

  app.patch('/api/admin/profile/photo', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const profileImageUrl = sanitizeHttpUrl(b.profile_image_url, { allowRelative: true });
    const nextPhotoPublicId = asString(b.profile_image_public_id, 240) || null;
    const deletePrevious = b.deletePrevious !== false;

    try {
      await ensureCmsSchemaAndSeed();
      const prev = await pool.query<{ profile_image_public_id: string | null }>(
        'SELECT profile_image_public_id FROM profile WHERE id = 1;',
      );

      if (
        deletePrevious &&
        prev.rows[0]?.profile_image_public_id &&
        prev.rows[0].profile_image_public_id !== nextPhotoPublicId
      ) {
        void deleteFromCloudinary(prev.rows[0].profile_image_public_id, 'image');
      }

      const updated = await pool.query(
        `UPDATE profile SET
          profile_image_url = $1,
          profile_image_public_id = $2,
          updated_at = NOW()
        WHERE id = 1
        RETURNING *;`,
        [profileImageUrl, nextPhotoPublicId],
      );

      invalidatePublicCache();
      await logAdminActivity(
        req.admin?.id ?? null,
        'UPDATE_PHOTO',
        'profile',
        1,
        profileImageUrl
          ? `Updated profile photo (${nextPhotoPublicId || profileImageUrl})`
          : 'Cleared profile photo',
      );
      return res.json({ item: updated.rows[0] });
    } catch (err) {
      console.error('Profile photo update failed:', err);
      return res.status(500).json({ error: 'Unable to update profile photo.' });
    }
  });

  // =========================================================================
  // EDUCATION CRUD + REORDER + STATUS
  // =========================================================================

  app.get('/api/admin/education', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });
    await ensureCmsSchemaAndSeed();
    const result = await pool.query('SELECT * FROM education ORDER BY display_order ASC, id ASC;');
    return res.json({ items: result.rows });
  });

  app.post('/api/admin/education', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const degree = asString(b.degree, 240);
    const institution = asString(b.institution, 240);
    if (!degree || !institution) {
      return res.status(400).json({ error: 'Degree and institution are required.' });
    }

    await ensureCmsSchemaAndSeed();
    const maxOrder = await pool.query<{ next: number }>(
      'SELECT COALESCE(MAX(display_order), 0) + 1 AS next FROM education;',
    );
    const status = asStatus(b.status, 'draft');

    const inserted = await pool.query(
      `INSERT INTO education (
        degree, institution, university, location, start_date, end_date,
        currently_studying, period_label, status_label, description, focus_areas,
        display_order, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12, $13)
      RETURNING *;`,
      [
        degree,
        institution,
        asString(b.university, 200),
        asString(b.location, 180),
        asString(b.start_date, 40),
        asString(b.end_date, 40),
        Boolean(b.currently_studying),
        asString(b.period_label, 120),
        asString(b.status_label, 120),
        asString(b.description, 2000),
        JSON.stringify(asStringArray(b.focus_areas, 30, 180)),
        Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : maxOrder.rows[0].next,
        status,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'CREATE',
      'education',
      inserted.rows[0].id,
      `Created education record "${degree}" (${status})`,
    );

    return res.status(201).json({ item: inserted.rows[0] });
  });

  app.put('/api/admin/education/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid education ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const degree = asString(b.degree, 240);
    const institution = asString(b.institution, 240);
    if (!degree || !institution) {
      return res.status(400).json({ error: 'Degree and institution are required.' });
    }

    const updated = await pool.query(
      `UPDATE education SET
        degree = $1, institution = $2, university = $3, location = $4,
        start_date = $5, end_date = $6, currently_studying = $7,
        period_label = $8, status_label = $9, description = $10,
        focus_areas = $11::jsonb, status = $12, updated_at = NOW()
      WHERE id = $13 RETURNING *;`,
      [
        degree,
        institution,
        asString(b.university, 200),
        asString(b.location, 180),
        asString(b.start_date, 40),
        asString(b.end_date, 40),
        Boolean(b.currently_studying),
        asString(b.period_label, 120),
        asString(b.status_label, 120),
        asString(b.description, 2000),
        JSON.stringify(asStringArray(b.focus_areas, 30, 180)),
        asStatus(b.status, 'draft'),
        id,
      ],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Education record not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'UPDATE',
      'education',
      id,
      `Updated education record "${degree}"`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.patch('/api/admin/education/:id/status', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid education ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const status = asStatus((req.body as Record<string, unknown>)?.status);
    const updated = await pool.query(
      'UPDATE education SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *;',
      [status, id],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Education record not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      status.toUpperCase(),
      'education',
      id,
      `Changed education "${updated.rows[0].degree}" status to ${status}`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.delete('/api/admin/education/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid education ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const deleted = await pool.query('DELETE FROM education WHERE id = $1 RETURNING degree;', [id]);
    if (deleted.rows.length === 0) return res.status(404).json({ error: 'Education record not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'DELETE',
      'education',
      id,
      `Deleted education record "${deleted.rows[0].degree}"`,
    );
    return res.json({ ok: true });
  });

  // =========================================================================
  // SKILLS CRUD + REORDER + STATUS
  // =========================================================================

  app.get('/api/admin/skills', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });
    await ensureCmsSchemaAndSeed();
    const result = await pool.query('SELECT * FROM skills ORDER BY display_order ASC, id ASC;');
    return res.json({ items: result.rows });
  });

  app.post('/api/admin/skills', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const name = asString(b.name, 120);
    if (!name) return res.status(400).json({ error: 'Skill name is required.' });

    const category = (VALID_SKILL_CATEGORIES as readonly string[]).includes(String(b.category))
      ? String(b.category)
      : 'Frontend';
    const learningStatus = (VALID_LEARNING_STATUSES as readonly string[]).includes(
      String(b.learning_status),
    )
      ? String(b.learning_status)
      : 'Experienced';
    const proficiency = Math.min(100, Math.max(0, Math.round(Number(b.proficiency_level ?? 75))));
    const status = asStatus(b.status, 'draft');
    const logoUrl = sanitizeHttpUrl(b.logo_url, { allowRelative: true });

    await ensureCmsSchemaAndSeed();
    const baseSlug = asSlug(b.slug || `${category.split(' ')[0]}-${name}`, 'skill');
    const slugExists = await pool.query('SELECT 1 FROM skills WHERE slug = $1;', [baseSlug]);
    const finalSlug = slugExists.rows.length > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const maxOrder = await pool.query<{ next: number }>(
      'SELECT COALESCE(MAX(display_order), 0) + 1 AS next FROM skills;',
    );

    const inserted = await pool.query(
      `INSERT INTO skills (
        slug, name, category, description, proficiency_level, learning_status,
        logo_url, logo_public_id, icon_key, what_i_know, practical_usage,
        related_projects, other_contexts, related_skills, display_order, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12::jsonb, $13::jsonb, $14::jsonb, $15, $16)
      RETURNING *;`,
      [
        finalSlug,
        name,
        category,
        asString(b.description, 1000),
        proficiency,
        learningStatus,
        logoUrl,
        asString(b.logo_public_id, 240) || null,
        asString(b.icon_key, 80) || 'terminal',
        JSON.stringify(asStringArray(b.what_i_know, 20, 240)),
        asString(b.practical_usage, 1000),
        JSON.stringify(asStringArray(b.related_projects, 20, 140)),
        JSON.stringify(asStringArray(b.other_contexts, 20, 140)),
        JSON.stringify(asStringArray(b.related_skills, 20, 140)),
        Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : maxOrder.rows[0].next,
        status,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'CREATE',
      'skills',
      inserted.rows[0].id,
      `Created skill "${name}" (${status})`,
    );

    return res.status(201).json({ item: inserted.rows[0] });
  });

  app.put('/api/admin/skills/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid skill ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const name = asString(b.name, 120);
    if (!name) return res.status(400).json({ error: 'Skill name is required.' });

    const category = (VALID_SKILL_CATEGORIES as readonly string[]).includes(String(b.category))
      ? String(b.category)
      : 'Frontend';
    const learningStatus = (VALID_LEARNING_STATUSES as readonly string[]).includes(
      String(b.learning_status),
    )
      ? String(b.learning_status)
      : 'Experienced';
    const proficiency = Math.min(100, Math.max(0, Math.round(Number(b.proficiency_level ?? 75))));
    const status = asStatus(b.status, 'draft');
    const logoUrl = sanitizeHttpUrl(b.logo_url, { allowRelative: true });
    const nextLogoPublicId = asString(b.logo_public_id, 240) || null;

    const prev = await pool.query<{ logo_public_id: string | null }>(
      'SELECT logo_public_id FROM skills WHERE id = $1;',
      [id],
    );
    if (prev.rows.length === 0) return res.status(404).json({ error: 'Skill not found.' });

    if (prev.rows[0].logo_public_id && prev.rows[0].logo_public_id !== nextLogoPublicId) {
      void deleteFromCloudinary(prev.rows[0].logo_public_id, 'image');
    }

    const updated = await pool.query(
      `UPDATE skills SET
        name = $1, category = $2, description = $3, proficiency_level = $4,
        learning_status = $5, logo_url = $6, logo_public_id = $7, icon_key = $8,
        what_i_know = $9::jsonb, practical_usage = $10, related_projects = $11::jsonb,
        other_contexts = $12::jsonb, related_skills = $13::jsonb, status = $14, updated_at = NOW()
      WHERE id = $15 RETURNING *;`,
      [
        name,
        category,
        asString(b.description, 1000),
        proficiency,
        learningStatus,
        logoUrl,
        nextLogoPublicId,
        asString(b.icon_key, 80) || 'terminal',
        JSON.stringify(asStringArray(b.what_i_know, 20, 240)),
        asString(b.practical_usage, 1000),
        JSON.stringify(asStringArray(b.related_projects, 20, 140)),
        JSON.stringify(asStringArray(b.other_contexts, 20, 140)),
        JSON.stringify(asStringArray(b.related_skills, 20, 140)),
        status,
        id,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'UPDATE',
      'skills',
      id,
      `Updated skill "${name}"`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.patch('/api/admin/skills/:id/status', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid skill ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const status = asStatus((req.body as Record<string, unknown>)?.status);
    const updated = await pool.query(
      'UPDATE skills SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *;',
      [status, id],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Skill not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      status.toUpperCase(),
      'skills',
      id,
      `Changed skill "${updated.rows[0].name}" status to ${status}`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.delete('/api/admin/skills/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid skill ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const deleted = await pool.query<{ name: string; logo_public_id: string | null }>(
      'DELETE FROM skills WHERE id = $1 RETURNING name, logo_public_id;',
      [id],
    );
    if (deleted.rows.length === 0) return res.status(404).json({ error: 'Skill not found.' });

    if (deleted.rows[0].logo_public_id) {
      void deleteFromCloudinary(deleted.rows[0].logo_public_id, 'image');
    }

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'DELETE',
      'skills',
      id,
      `Deleted skill "${deleted.rows[0].name}"`,
    );
    return res.json({ ok: true });
  });

  // =========================================================================
  // CERTIFICATES CRUD + STATUS
  // =========================================================================

  app.get('/api/admin/certificates', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });
    await ensureCmsSchemaAndSeed();
    const result = await pool.query('SELECT * FROM certificates ORDER BY display_order ASC, id ASC;');
    return res.json({ items: result.rows });
  });

  app.post('/api/admin/certificates', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const title = asString(b.title, 200);
    const issuer = asString(b.issuer, 200);
    const fileUrl = sanitizeHttpUrl(b.certificate_file_url, { allowRelative: true });
    if (!title || !issuer || !fileUrl) {
      return res.status(400).json({ error: 'Title, issuer, and certificate file URL are required.' });
    }

    const assetType = b.asset_type === 'pdf' || fileUrl.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image';
    const status = asStatus(b.status, 'draft');

    await ensureCmsSchemaAndSeed();
    const maxOrder = await pool.query<{ next: number }>(
      'SELECT COALESCE(MAX(display_order), 0) + 1 AS next FROM certificates;',
    );

    const inserted = await pool.query(
      `INSERT INTO certificates (
        title, issuer, issue_date, expiry_date, credential_id, credential_url,
        certificate_file_url, cloudinary_public_id, asset_type, description,
        display_order, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *;`,
      [
        title,
        issuer,
        asString(b.issue_date, 80),
        asString(b.expiry_date, 80),
        asString(b.credential_id, 140),
        sanitizeHttpUrl(b.credential_url),
        fileUrl,
        asString(b.cloudinary_public_id, 240) || null,
        assetType,
        asString(b.description, 2000),
        Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : maxOrder.rows[0].next,
        status,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'CREATE',
      'certificates',
      inserted.rows[0].id,
      `Added certificate "${title}" (${status})`,
    );
    return res.status(201).json({ item: inserted.rows[0] });
  });

  app.put('/api/admin/certificates/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid certificate ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const title = asString(b.title, 200);
    const issuer = asString(b.issuer, 200);
    const fileUrl = sanitizeHttpUrl(b.certificate_file_url, { allowRelative: true });
    if (!title || !issuer || !fileUrl) {
      return res.status(400).json({ error: 'Title, issuer, and certificate file URL are required.' });
    }

    const assetType = b.asset_type === 'pdf' || fileUrl.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image';
    const nextPublicId = asString(b.cloudinary_public_id, 240) || null;
    const prev = await pool.query<{ cloudinary_public_id: string | null; asset_type: string }>(
      'SELECT cloudinary_public_id, asset_type FROM certificates WHERE id = $1;',
      [id],
    );
    if (prev.rows.length === 0) return res.status(404).json({ error: 'Certificate not found.' });

    if (prev.rows[0].cloudinary_public_id && prev.rows[0].cloudinary_public_id !== nextPublicId) {
      void deleteFromCloudinary(
        prev.rows[0].cloudinary_public_id,
        prev.rows[0].asset_type === 'pdf' ? 'raw' : 'image',
      );
    }

    const updated = await pool.query(
      `UPDATE certificates SET
        title = $1, issuer = $2, issue_date = $3, expiry_date = $4,
        credential_id = $5, credential_url = $6, certificate_file_url = $7,
        cloudinary_public_id = $8, asset_type = $9, description = $10,
        status = $11, updated_at = NOW()
      WHERE id = $12 RETURNING *;`,
      [
        title,
        issuer,
        asString(b.issue_date, 80),
        asString(b.expiry_date, 80),
        asString(b.credential_id, 140),
        sanitizeHttpUrl(b.credential_url),
        fileUrl,
        nextPublicId,
        assetType,
        asString(b.description, 2000),
        asStatus(b.status, 'draft'),
        id,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'UPDATE',
      'certificates',
      id,
      `Updated certificate "${title}"`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.patch('/api/admin/certificates/:id/status', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid certificate ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const status = asStatus((req.body as Record<string, unknown>)?.status);
    const updated = await pool.query(
      'UPDATE certificates SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *;',
      [status, id],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Certificate not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      status.toUpperCase(),
      'certificates',
      id,
      `Changed certificate "${updated.rows[0].title}" status to ${status}`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.delete('/api/admin/certificates/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid certificate ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const deleted = await pool.query<{
      title: string;
      cloudinary_public_id: string | null;
      asset_type: string;
    }>(
      'DELETE FROM certificates WHERE id = $1 RETURNING title, cloudinary_public_id, asset_type;',
      [id],
    );
    if (deleted.rows.length === 0) return res.status(404).json({ error: 'Certificate not found.' });

    if (deleted.rows[0].cloudinary_public_id) {
      void deleteFromCloudinary(
        deleted.rows[0].cloudinary_public_id,
        deleted.rows[0].asset_type === 'pdf' ? 'raw' : 'image',
      );
    }

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'DELETE',
      'certificates',
      id,
      `Deleted certificate "${deleted.rows[0].title}"`,
    );
    return res.json({ ok: true });
  });

  // =========================================================================
  // PROJECTS CRUD + STATUS
  // =========================================================================

  app.get('/api/admin/projects', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });
    await ensureCmsSchemaAndSeed();
    const result = await pool.query('SELECT * FROM projects ORDER BY display_order ASC, id ASC;');
    return res.json({ items: result.rows });
  });

  app.post('/api/admin/projects', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const title = asString(b.title, 180);
    if (!title) return res.status(400).json({ error: 'Project title is required.' });

    await ensureCmsSchemaAndSeed();
    const baseSlug = asSlug(b.slug || title, 'project');
    const slugCheck = await pool.query('SELECT 1 FROM projects WHERE slug = $1;', [baseSlug]);
    const finalSlug = slugCheck.rows.length > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const maxOrder = await pool.query<{ next: number }>(
      'SELECT COALESCE(MAX(display_order), 0) + 1 AS next FROM projects;',
    );
    const status = asStatus(b.status, 'draft');

    const architecture = Array.isArray(b.architecture)
      ? b.architecture.slice(0, 8)
      : [];
    const planetConfig =
      b.planet_config && typeof b.planet_config === 'object'
        ? b.planet_config
        : {
            baseColor: '#2E6F40',
            secondaryColor: '#B5F36B',
            atmosphereColor: '#9FE855',
            orbitRadius: 6.2 + maxOrder.rows[0].next * 1.4,
            orbitSpeed: 0.14,
            size: 0.82,
            hasRing: false,
            hasClouds: true,
            initialAngle: maxOrder.rows[0].next * 1.1,
          };

    const inserted = await pool.query(
      `INSERT INTO projects (
        title, slug, tagline, category, year, project_status,
        description, long_description, problem_statement, solution,
        features, architecture, challenges, learnings,
        thumbnail_url, cloudinary_public_id, technologies,
        github_url, live_url, featured, planet_config, display_order, status
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10,
        $11::jsonb, $12::jsonb, $13::jsonb, $14::jsonb,
        $15, $16, $17::jsonb,
        $18, $19, $20, $21::jsonb, $22, $23
      ) RETURNING *;`,
      [
        title,
        finalSlug,
        asString(b.tagline, 240),
        asString(b.category, 80) || 'Full-Stack',
        asString(b.year, 40) || String(new Date().getFullYear()),
        asString(b.project_status, 60) || 'Completed',
        asString(b.description, 2000),
        asString(b.long_description, 6000),
        asString(b.problem_statement, 2000),
        asString(b.solution, 2000),
        JSON.stringify(asStringArray(b.features, 25, 300)),
        JSON.stringify(architecture),
        JSON.stringify(asStringArray(b.challenges, 20, 300)),
        JSON.stringify(asStringArray(b.learnings, 20, 300)),
        sanitizeHttpUrl(b.thumbnail_url, { allowRelative: true }),
        asString(b.cloudinary_public_id, 240) || null,
        JSON.stringify(asStringArray(b.technologies, 30, 80)),
        sanitizeHttpUrl(b.github_url),
        sanitizeHttpUrl(b.live_url),
        Boolean(b.featured),
        JSON.stringify(planetConfig),
        Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : maxOrder.rows[0].next,
        status,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'CREATE',
      'projects',
      inserted.rows[0].id,
      `Created project "${title}" (${status})`,
    );
    return res.status(201).json({ item: inserted.rows[0] });
  });

  app.put('/api/admin/projects/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid project ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const title = asString(b.title, 180);
    if (!title) return res.status(400).json({ error: 'Project title is required.' });

    const prev = await pool.query<{ cloudinary_public_id: string | null; slug: string }>(
      'SELECT cloudinary_public_id, slug FROM projects WHERE id = $1;',
      [id],
    );
    if (prev.rows.length === 0) return res.status(404).json({ error: 'Project not found.' });

    const nextThumbPublicId = asString(b.cloudinary_public_id, 240) || null;
    if (
      prev.rows[0].cloudinary_public_id &&
      prev.rows[0].cloudinary_public_id !== nextThumbPublicId
    ) {
      void deleteFromCloudinary(prev.rows[0].cloudinary_public_id, 'image');
    }

    const desiredSlug = asSlug(b.slug || prev.rows[0].slug, 'project');
    const slugConflict = await pool.query(
      'SELECT 1 FROM projects WHERE slug = $1 AND id <> $2;',
      [desiredSlug, id],
    );
    const finalSlug = slugConflict.rows.length > 0 ? prev.rows[0].slug : desiredSlug;

    const updated = await pool.query(
      `UPDATE projects SET
        title = $1, slug = $2, tagline = $3, category = $4, year = $5, project_status = $6,
        description = $7, long_description = $8, problem_statement = $9, solution = $10,
        features = $11::jsonb, architecture = $12::jsonb, challenges = $13::jsonb, learnings = $14::jsonb,
        thumbnail_url = $15, cloudinary_public_id = $16, technologies = $17::jsonb,
        github_url = $18, live_url = $19, featured = $20, status = $21, updated_at = NOW()
      WHERE id = $22 RETURNING *;`,
      [
        title,
        finalSlug,
        asString(b.tagline, 240),
        asString(b.category, 80) || 'Full-Stack',
        asString(b.year, 40),
        asString(b.project_status, 60) || 'Completed',
        asString(b.description, 2000),
        asString(b.long_description, 6000),
        asString(b.problem_statement, 2000),
        asString(b.solution, 2000),
        JSON.stringify(asStringArray(b.features, 25, 300)),
        JSON.stringify(Array.isArray(b.architecture) ? b.architecture.slice(0, 8) : []),
        JSON.stringify(asStringArray(b.challenges, 20, 300)),
        JSON.stringify(asStringArray(b.learnings, 20, 300)),
        sanitizeHttpUrl(b.thumbnail_url, { allowRelative: true }),
        nextThumbPublicId,
        JSON.stringify(asStringArray(b.technologies, 30, 80)),
        sanitizeHttpUrl(b.github_url),
        sanitizeHttpUrl(b.live_url),
        Boolean(b.featured),
        asStatus(b.status, 'draft'),
        id,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'UPDATE',
      'projects',
      id,
      `Updated project "${title}"`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.patch('/api/admin/projects/:id/status', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid project ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const status = asStatus((req.body as Record<string, unknown>)?.status);
    const updated = await pool.query(
      'UPDATE projects SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *;',
      [status, id],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Project not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      status.toUpperCase(),
      'projects',
      id,
      `Changed project "${updated.rows[0].title}" status to ${status}`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.delete('/api/admin/projects/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid project ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const deleted = await pool.query<{ title: string; cloudinary_public_id: string | null }>(
      'DELETE FROM projects WHERE id = $1 RETURNING title, cloudinary_public_id;',
      [id],
    );
    if (deleted.rows.length === 0) return res.status(404).json({ error: 'Project not found.' });

    if (deleted.rows[0].cloudinary_public_id) {
      void deleteFromCloudinary(deleted.rows[0].cloudinary_public_id, 'image');
    }

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'DELETE',
      'projects',
      id,
      `Deleted project "${deleted.rows[0].title}"`,
    );
    return res.json({ ok: true });
  });

  // =========================================================================
  // EXPERIENCE CRUD + STATUS
  // =========================================================================

  app.get('/api/admin/experience', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });
    await ensureCmsSchemaAndSeed();
    const result = await pool.query('SELECT * FROM experience ORDER BY display_order ASC, id ASC;');
    return res.json({ items: result.rows });
  });

  app.post('/api/admin/experience', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const company = asString(b.company, 200);
    const position = asString(b.position, 200);
    if (!company || !position) {
      return res.status(400).json({ error: 'Company/context and position/title are required.' });
    }

    await ensureCmsSchemaAndSeed();
    const maxOrder = await pool.query<{ next: number }>(
      'SELECT COALESCE(MAX(display_order), 0) + 1 AS next FROM experience;',
    );
    const status = asStatus(b.status, 'draft');

    const inserted = await pool.query(
      `INSERT INTO experience (
        company, position, employment_type, location, start_date, end_date,
        currently_working, period_label, description, highlights, technologies,
        display_order, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12, $13)
      RETURNING *;`,
      [
        company,
        position,
        asString(b.employment_type, 80) || 'Full-Time',
        asString(b.location, 160),
        asString(b.start_date, 60),
        asString(b.end_date, 60),
        Boolean(b.currently_working),
        asString(b.period_label, 120),
        asString(b.description, 3000),
        JSON.stringify(asStringArray(b.highlights, 20, 300)),
        JSON.stringify(asStringArray(b.technologies, 25, 80)),
        Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : maxOrder.rows[0].next,
        status,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'CREATE',
      'experience',
      inserted.rows[0].id,
      `Created experience "${position}" at "${company}" (${status})`,
    );
    return res.status(201).json({ item: inserted.rows[0] });
  });

  app.put('/api/admin/experience/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid experience ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const company = asString(b.company, 200);
    const position = asString(b.position, 200);
    if (!company || !position) {
      return res.status(400).json({ error: 'Company/context and position/title are required.' });
    }

    const updated = await pool.query(
      `UPDATE experience SET
        company = $1, position = $2, employment_type = $3, location = $4,
        start_date = $5, end_date = $6, currently_working = $7, period_label = $8,
        description = $9, highlights = $10::jsonb, technologies = $11::jsonb,
        status = $12, updated_at = NOW()
      WHERE id = $13 RETURNING *;`,
      [
        company,
        position,
        asString(b.employment_type, 80) || 'Full-Time',
        asString(b.location, 160),
        asString(b.start_date, 60),
        asString(b.end_date, 60),
        Boolean(b.currently_working),
        asString(b.period_label, 120),
        asString(b.description, 3000),
        JSON.stringify(asStringArray(b.highlights, 20, 300)),
        JSON.stringify(asStringArray(b.technologies, 25, 80)),
        asStatus(b.status, 'draft'),
        id,
      ],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Experience record not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'UPDATE',
      'experience',
      id,
      `Updated experience "${position}"`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.patch('/api/admin/experience/:id/status', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid experience ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const status = asStatus((req.body as Record<string, unknown>)?.status);
    const updated = await pool.query(
      'UPDATE experience SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *;',
      [status, id],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Experience record not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      status.toUpperCase(),
      'experience',
      id,
      `Changed experience "${updated.rows[0].position}" status to ${status}`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.delete('/api/admin/experience/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid experience ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const deleted = await pool.query<{ position: string }>(
      'DELETE FROM experience WHERE id = $1 RETURNING position;',
      [id],
    );
    if (deleted.rows.length === 0) return res.status(404).json({ error: 'Experience record not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'DELETE',
      'experience',
      id,
      `Deleted experience "${deleted.rows[0].position}"`,
    );
    return res.json({ ok: true });
  });

  // =========================================================================
  // ACHIEVEMENTS CRUD + STATUS
  // =========================================================================

  app.get('/api/admin/achievements', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });
    await ensureCmsSchemaAndSeed();
    const result = await pool.query('SELECT * FROM achievements ORDER BY display_order ASC, id ASC;');
    return res.json({ items: result.rows });
  });

  app.post('/api/admin/achievements', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const title = asString(b.title, 200);
    if (!title) return res.status(400).json({ error: 'Achievement title is required.' });

    await ensureCmsSchemaAndSeed();
    const maxOrder = await pool.query<{ next: number }>(
      'SELECT COALESCE(MAX(display_order), 0) + 1 AS next FROM achievements;',
    );
    const status = asStatus(b.status, 'draft');

    const inserted = await pool.query(
      `INSERT INTO achievements (
        title, organization, date, description, image_url, cloudinary_public_id,
        display_order, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *;`,
      [
        title,
        asString(b.organization, 200),
        asString(b.date, 80),
        asString(b.description, 2000),
        sanitizeHttpUrl(b.image_url, { allowRelative: true }),
        asString(b.cloudinary_public_id, 240) || null,
        Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : maxOrder.rows[0].next,
        status,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'CREATE',
      'achievements',
      inserted.rows[0].id,
      `Created achievement "${title}" (${status})`,
    );
    return res.status(201).json({ item: inserted.rows[0] });
  });

  app.put('/api/admin/achievements/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid achievement ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const title = asString(b.title, 200);
    if (!title) return res.status(400).json({ error: 'Achievement title is required.' });

    const prev = await pool.query<{ cloudinary_public_id: string | null }>(
      'SELECT cloudinary_public_id FROM achievements WHERE id = $1;',
      [id],
    );
    if (prev.rows.length === 0) return res.status(404).json({ error: 'Achievement not found.' });

    const nextImgId = asString(b.cloudinary_public_id, 240) || null;
    if (prev.rows[0].cloudinary_public_id && prev.rows[0].cloudinary_public_id !== nextImgId) {
      void deleteFromCloudinary(prev.rows[0].cloudinary_public_id, 'image');
    }

    const updated = await pool.query(
      `UPDATE achievements SET
        title = $1, organization = $2, date = $3, description = $4,
        image_url = $5, cloudinary_public_id = $6, status = $7, updated_at = NOW()
      WHERE id = $8 RETURNING *;`,
      [
        title,
        asString(b.organization, 200),
        asString(b.date, 80),
        asString(b.description, 2000),
        sanitizeHttpUrl(b.image_url, { allowRelative: true }),
        nextImgId,
        asStatus(b.status, 'draft'),
        id,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'UPDATE',
      'achievements',
      id,
      `Updated achievement "${title}"`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.patch('/api/admin/achievements/:id/status', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid achievement ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const status = asStatus((req.body as Record<string, unknown>)?.status);
    const updated = await pool.query(
      'UPDATE achievements SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *;',
      [status, id],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Achievement not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      status.toUpperCase(),
      'achievements',
      id,
      `Changed achievement "${updated.rows[0].title}" status to ${status}`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.delete('/api/admin/achievements/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid achievement ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const deleted = await pool.query<{ title: string; cloudinary_public_id: string | null }>(
      'DELETE FROM achievements WHERE id = $1 RETURNING title, cloudinary_public_id;',
      [id],
    );
    if (deleted.rows.length === 0) return res.status(404).json({ error: 'Achievement not found.' });

    if (deleted.rows[0].cloudinary_public_id) {
      void deleteFromCloudinary(deleted.rows[0].cloudinary_public_id, 'image');
    }

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'DELETE',
      'achievements',
      id,
      `Deleted achievement "${deleted.rows[0].title}"`,
    );
    return res.json({ ok: true });
  });

  // =========================================================================
  // SOCIAL LINKS CRUD + STATUS
  // =========================================================================

  app.get('/api/admin/social-links', async (_req, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });
    await ensureCmsSchemaAndSeed();
    const result = await pool.query('SELECT * FROM social_links ORDER BY display_order ASC, id ASC;');
    return res.json({ items: result.rows });
  });

  app.post('/api/admin/social-links', async (req: AdminRequest, res) => {
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const platform = asString(b.platform, 80);
    const url = sanitizeHttpUrl(b.url, { allowMailto: true });
    if (!platform || !url) {
      return res.status(400).json({ error: 'Platform and valid http/https/mailto URL are required.' });
    }

    await ensureCmsSchemaAndSeed();
    const maxOrder = await pool.query<{ next: number }>(
      'SELECT COALESCE(MAX(display_order), 0) + 1 AS next FROM social_links;',
    );
    const status = asStatus(b.status, 'draft');

    const inserted = await pool.query(
      `INSERT INTO social_links (platform, url, icon, display_order, status)
       VALUES ($1, $2, $3, $4, $5) RETURNING *;`,
      [
        platform,
        url,
        asString(b.icon, 60) || 'globe',
        Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : maxOrder.rows[0].next,
        status,
      ],
    );

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'CREATE',
      'social_links',
      inserted.rows[0].id,
      `Added social link "${platform}" (${status})`,
    );
    return res.status(201).json({ item: inserted.rows[0] });
  });

  app.put('/api/admin/social-links/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid social link ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const b = (req.body || {}) as Record<string, unknown>;
    const platform = asString(b.platform, 80);
    const url = sanitizeHttpUrl(b.url, { allowMailto: true });
    if (!platform || !url) {
      return res.status(400).json({ error: 'Platform and valid http/https/mailto URL are required.' });
    }

    const updated = await pool.query(
      `UPDATE social_links SET platform = $1, url = $2, icon = $3, status = $4, updated_at = NOW()
       WHERE id = $5 RETURNING *;`,
      [platform, url, asString(b.icon, 60) || 'globe', asStatus(b.status, 'draft'), id],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Social link not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'UPDATE',
      'social_links',
      id,
      `Updated social link "${platform}"`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.patch('/api/admin/social-links/:id/status', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid social link ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const status = asStatus((req.body as Record<string, unknown>)?.status);
    const updated = await pool.query(
      'UPDATE social_links SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *;',
      [status, id],
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Social link not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      status.toUpperCase(),
      'social_links',
      id,
      `Changed social link "${updated.rows[0].platform}" status to ${status}`,
    );
    return res.json({ item: updated.rows[0] });
  });

  app.delete('/api/admin/social-links/:id', async (req: AdminRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid social link ID.' });
    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const deleted = await pool.query<{ platform: string }>(
      'DELETE FROM social_links WHERE id = $1 RETURNING platform;',
      [id],
    );
    if (deleted.rows.length === 0) return res.status(404).json({ error: 'Social link not found.' });

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'DELETE',
      'social_links',
      id,
      `Deleted social link "${deleted.rows[0].platform}"`,
    );
    return res.json({ ok: true });
  });

  // =========================================================================
  // GENERIC DISPLAY ORDER REORDERING ACROSS ALLOWED ENTITIES
  // =========================================================================

  const REORDER_TABLE_MAP: Record<string, string> = {
    education: 'education',
    skills: 'skills',
    certificates: 'certificates',
    projects: 'projects',
    experience: 'experience',
    achievements: 'achievements',
    'social-links': 'social_links',
    files: 'portfolio_files',
  };

  app.post('/api/admin/:entity/reorder', async (req: AdminRequest, res) => {
    const entityKey = req.params.entity;
    const tableName = REORDER_TABLE_MAP[entityKey];
    if (!tableName) {
      return res.status(400).json({ error: 'Unsupported reorder entity.' });
    }

    const pool = getDbPool();
    if (!pool) return res.status(503).json({ error: 'Database unavailable.' });

    const orderedIdsRaw = (req.body as Record<string, unknown>)?.orderedIds;
    if (!Array.isArray(orderedIdsRaw) || orderedIdsRaw.length === 0) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }

    const orderedIds = orderedIdsRaw
      .map((v) => Number(v))
      .filter((v) => Number.isInteger(v) && v > 0);
    if (orderedIds.length === 0) {
      return res.status(400).json({ error: 'orderedIds must contain positive integer IDs.' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (let idx = 0; idx < orderedIds.length; idx++) {
        await client.query(
          `UPDATE ${tableName} SET display_order = $1, updated_at = NOW() WHERE id = $2;`,
          [idx + 1, orderedIds[idx]],
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      console.error(`Failed to reorder ${tableName}:`, err);
      return res.status(500).json({ error: 'Failed to reorder items.' });
    } finally {
      client.release();
    }

    invalidatePublicCache();
    await logAdminActivity(
      req.admin?.id ?? null,
      'REORDER',
      tableName,
      null,
      `Reordered ${orderedIds.length} items in ${tableName}`,
    );

    return res.json({ ok: true });
  });
}
