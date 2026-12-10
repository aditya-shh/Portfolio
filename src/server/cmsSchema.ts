import type { PoolClient } from 'pg';
import { getDbPool } from './db.ts';
import { siteConfig } from '../config/site.ts';
import { educationData } from '../data/education.ts';
import { experienceData } from '../data/experience.ts';
import { projectsData } from '../data/projects.ts';
import { techStackItems, type TechCategoryId } from '../data/techStack.ts';

let cmsReadyPromise: Promise<void> | null = null;

export const VALID_PUBLISH_STATUSES = ['draft', 'published', 'archived'] as const;
export type PublishStatus = (typeof VALID_PUBLISH_STATUSES)[number];

export const VALID_SKILL_CATEGORIES = [
  'Frontend',
  'Backend',
  'Database & Storage',
  'DevOps & Cloud',
  'Programming Languages',
  'Tools & Development Environment',
] as const;

export const VALID_LEARNING_STATUSES = ['Experienced', 'Learning', 'Exploring'] as const;

const TECH_CATEGORY_MAP: Record<TechCategoryId, (typeof VALID_SKILL_CATEGORIES)[number]> = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Database & Storage',
  devops: 'DevOps & Cloud',
  languages: 'Programming Languages',
  tools: 'Tools & Development Environment',
};

export function sanitizeHttpUrl(
  raw: unknown,
  options: { allowRelative?: boolean; allowMailto?: boolean } = {},
): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (options.allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'http:' || protocol === 'https:') {
      return parsed.toString();
    }
    if (options.allowMailto && protocol === 'mailto:') {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

async function seedInitialCmsData(client: PoolClient): Promise<void> {
  // Use a session-level PostgreSQL advisory lock so concurrent requests never double-seed
  await client.query('SELECT pg_advisory_lock(84291044);');
  try {
    // 1. Seed Profile if empty
    const profileCount = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM profile;');
    if (Number(profileCount.rows[0]?.count ?? 0) === 0) {
      await client.query(
        `INSERT INTO profile (
          id, full_name, brand, signature, headline, role, learning_focus, subtitle,
          education_short, location, email, phone, website, github_username, bio,
          hero_intro, about_text, profile_image_url, profile_image_public_id,
          resume_url, resume_public_id, interests, learning_goals, philosophy
        ) VALUES (
          1, $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12, $13, $14,
          $15, $16, $17, NULL,
          $18, NULL, $19::jsonb, $20::jsonb, $21::jsonb
        ) ON CONFLICT (id) DO NOTHING;`,
        [
          siteConfig.name,
          siteConfig.brand,
          siteConfig.signature,
          'Full-Stack Web Developer & DevOps Learner.',
          siteConfig.title,
          siteConfig.learningFocus,
          siteConfig.subtitle,
          siteConfig.educationShort,
          siteConfig.location,
          siteConfig.email,
          '',
          siteConfig.website,
          siteConfig.githubUsername,
          siteConfig.intro,
          siteConfig.heroIntro,
          `Based in ${siteConfig.location} and pursuing a BE in Computer Engineering at NCIT, I focus on building practical full-stack web applications with React, TypeScript, Node.js, and PostgreSQL while steadily developing Linux, Docker, CI/CD, and cloud infrastructure skills.`,
          siteConfig.assets.hasCustomPhoto ? siteConfig.assets.photoUrl : null,
          siteConfig.assets.hasCustomResumePdf ? siteConfig.assets.resumePdfUrl : null,
          JSON.stringify([...siteConfig.interests]),
          JSON.stringify([...siteConfig.learningGoals]),
          JSON.stringify([...siteConfig.philosophy]),
        ],
      );
    }

    // 2. Seed Education if empty
    const eduCount = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM education;');
    if (Number(eduCount.rows[0]?.count ?? 0) === 0) {
      for (let i = 0; i < educationData.length; i++) {
        const ed = educationData[i];
        await client.query(
          `INSERT INTO education (
            degree, institution, university, location, start_date, end_date,
            currently_studying, period_label, status_label, description, focus_areas,
            display_order, status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12, 'published');`,
          [
            ed.degree,
            ed.institution,
            ed.university,
            ed.location,
            '2022',
            '',
            true,
            ed.period,
            ed.status,
            'Undergraduate Computer Engineering program covering systems, software engineering, databases, and embedded computing.',
            JSON.stringify(ed.focusAreas),
            i + 1,
          ],
        );
      }
    }

    // 3. Seed Projects if empty
    const projCount = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM projects;');
    if (Number(projCount.rows[0]?.count ?? 0) === 0) {
      for (let i = 0; i < projectsData.length; i++) {
        const p = projectsData[i];
        await client.query(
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
            $15, NULL, $16::jsonb,
            $17, $18, $19, $20::jsonb, $21, 'published'
          ) ON CONFLICT (slug) DO NOTHING;`,
          [
            p.title,
            p.slug,
            p.tagline,
            p.category,
            p.year,
            p.status,
            p.description,
            p.description,
            p.problemStatement,
            p.solution,
            JSON.stringify(p.features),
            JSON.stringify(p.architecture),
            JSON.stringify(p.challenges),
            JSON.stringify(p.learnings),
            p.screenshotUrl,
            JSON.stringify(p.techStack),
            p.githubUrl,
            p.liveUrl,
            p.featured,
            JSON.stringify(p.planet),
            i + 1,
          ],
        );
      }
    }

    // 4. Seed Skills if empty
    const skillCount = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM skills;');
    if (Number(skillCount.rows[0]?.count ?? 0) === 0) {
      for (let i = 0; i < techStackItems.length; i++) {
        const t = techStackItems[i];
        const learningStatus = t.stage === 'used' ? 'Experienced' : 'Learning';
        const proficiency = t.stage === 'used' ? 84 : 58;
        await client.query(
          `INSERT INTO skills (
            slug, name, category, description, proficiency_level, learning_status,
            logo_url, logo_public_id, icon_key, what_i_know, practical_usage,
            related_projects, other_contexts, related_skills, display_order, status
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            NULL, NULL, $7, $8::jsonb, $9,
            $10::jsonb, $11::jsonb, $12::jsonb, $13, 'published'
          ) ON CONFLICT (slug) DO NOTHING;`,
          [
            t.id,
            t.name,
            TECH_CATEGORY_MAP[t.categoryId],
            t.description,
            proficiency,
            learningStatus,
            t.iconKey,
            JSON.stringify(t.whatIKnow),
            t.practicalUsage,
            JSON.stringify(t.projectSlugs),
            JSON.stringify(t.otherContexts),
            JSON.stringify(t.relatedIds),
            i + 1,
          ],
        );
      }
    }

    // 5. Seed Experience if empty
    const expCount = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM experience;');
    if (Number(expCount.rows[0]?.count ?? 0) === 0) {
      for (let i = 0; i < experienceData.length; i++) {
        const ex = experienceData[i];
        await client.query(
          `INSERT INTO experience (
            company, position, employment_type, location, start_date, end_date,
            currently_working, period_label, description, highlights, technologies,
            display_order, status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12, 'published');`,
          [
            ex.context,
            ex.title,
            ex.type,
            'Kathmandu, Nepal',
            ex.period,
            ex.period.includes('Present') ? '' : ex.period,
            ex.period.includes('Present'),
            ex.period,
            ex.summary,
            JSON.stringify(ex.highlights),
            JSON.stringify(ex.technologies),
            i + 1,
          ],
        );
      }
    }

    // 6. Seed Social Links if empty
    const socialCount = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM social_links;');
    if (Number(socialCount.rows[0]?.count ?? 0) === 0) {
      const defaults = [
        { platform: 'GitHub', url: siteConfig.githubUrl, icon: 'github' },
        { platform: 'LinkedIn', url: siteConfig.linkedinUrl, icon: 'linkedin' },
        { platform: 'Website', url: siteConfig.website, icon: 'globe' },
        { platform: 'Email', url: `mailto:${siteConfig.email}`, icon: 'mail' },
      ];
      for (let i = 0; i < defaults.length; i++) {
        const s = defaults[i];
        await client.query(
          `INSERT INTO social_links (platform, url, icon, display_order, status)
           VALUES ($1, $2, $3, $4, 'published');`,
          [s.platform, s.url, s.icon, i + 1],
        );
      }
    }
  } finally {
    await client.query('SELECT pg_advisory_unlock(84291044);').catch(() => {});
  }
}

export async function ensureCmsSchemaAndSeed(): Promise<boolean> {
  const pool = getDbPool();
  if (!pool) return false;

  if (!cmsReadyPromise) {
    cmsReadyPromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS admin_users (
            id SERIAL PRIMARY KEY,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            last_login TIMESTAMPTZ
          );

          CREATE TABLE IF NOT EXISTS admin_sessions (
            token_hash TEXT PRIMARY KEY,
            admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
            expires_at TIMESTAMPTZ NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions (expires_at);

          CREATE TABLE IF NOT EXISTS profile (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            full_name TEXT NOT NULL DEFAULT '',
            brand TEXT NOT NULL DEFAULT '</Aditya>',
            signature TEXT NOT NULL DEFAULT '</AS>',
            headline TEXT NOT NULL DEFAULT '',
            role TEXT NOT NULL DEFAULT '',
            learning_focus TEXT NOT NULL DEFAULT '',
            subtitle TEXT NOT NULL DEFAULT '',
            education_short TEXT NOT NULL DEFAULT '',
            location TEXT NOT NULL DEFAULT '',
            email TEXT NOT NULL DEFAULT '',
            phone TEXT NOT NULL DEFAULT '',
            website TEXT NOT NULL DEFAULT '',
            github_username TEXT NOT NULL DEFAULT '',
            bio TEXT NOT NULL DEFAULT '',
            hero_intro TEXT NOT NULL DEFAULT '',
            about_text TEXT NOT NULL DEFAULT '',
            profile_image_url TEXT,
            profile_image_public_id TEXT,
            resume_url TEXT,
            resume_public_id TEXT,
            interests JSONB NOT NULL DEFAULT '[]'::jsonb,
            learning_goals JSONB NOT NULL DEFAULT '[]'::jsonb,
            philosophy JSONB NOT NULL DEFAULT '[]'::jsonb,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS education (
            id SERIAL PRIMARY KEY,
            degree TEXT NOT NULL,
            institution TEXT NOT NULL,
            university TEXT NOT NULL DEFAULT '',
            location TEXT NOT NULL DEFAULT '',
            start_date TEXT NOT NULL DEFAULT '',
            end_date TEXT NOT NULL DEFAULT '',
            currently_studying BOOLEAN NOT NULL DEFAULT FALSE,
            period_label TEXT NOT NULL DEFAULT '',
            status_label TEXT NOT NULL DEFAULT '',
            description TEXT NOT NULL DEFAULT '',
            focus_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
            display_order INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_education_status_order ON education (status, display_order, id);

          CREATE TABLE IF NOT EXISTS skills (
            id SERIAL PRIMARY KEY,
            slug TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            category TEXT NOT NULL CHECK (category IN (
              'Frontend',
              'Backend',
              'Database & Storage',
              'DevOps & Cloud',
              'Programming Languages',
              'Tools & Development Environment'
            )),
            description TEXT NOT NULL DEFAULT '',
            proficiency_level INTEGER NOT NULL DEFAULT 75 CHECK (proficiency_level BETWEEN 0 AND 100),
            learning_status TEXT NOT NULL DEFAULT 'Experienced' CHECK (learning_status IN ('Experienced', 'Learning', 'Exploring')),
            logo_url TEXT,
            logo_public_id TEXT,
            icon_key TEXT NOT NULL DEFAULT 'terminal',
            what_i_know JSONB NOT NULL DEFAULT '[]'::jsonb,
            practical_usage TEXT NOT NULL DEFAULT '',
            related_projects JSONB NOT NULL DEFAULT '[]'::jsonb,
            other_contexts JSONB NOT NULL DEFAULT '[]'::jsonb,
            related_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
            display_order INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_skills_status_order ON skills (status, display_order, id);

          CREATE TABLE IF NOT EXISTS certificates (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            issuer TEXT NOT NULL,
            issue_date TEXT NOT NULL DEFAULT '',
            expiry_date TEXT NOT NULL DEFAULT '',
            credential_id TEXT NOT NULL DEFAULT '',
            credential_url TEXT,
            certificate_file_url TEXT NOT NULL,
            cloudinary_public_id TEXT,
            asset_type TEXT NOT NULL DEFAULT 'image' CHECK (asset_type IN ('image', 'pdf')),
            description TEXT NOT NULL DEFAULT '',
            display_order INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_certificates_status_order ON certificates (status, display_order, id);

          CREATE TABLE IF NOT EXISTS projects (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            tagline TEXT NOT NULL DEFAULT '',
            category TEXT NOT NULL DEFAULT 'Full-Stack',
            year TEXT NOT NULL DEFAULT '',
            project_status TEXT NOT NULL DEFAULT 'Completed',
            description TEXT NOT NULL DEFAULT '',
            long_description TEXT NOT NULL DEFAULT '',
            problem_statement TEXT NOT NULL DEFAULT '',
            solution TEXT NOT NULL DEFAULT '',
            features JSONB NOT NULL DEFAULT '[]'::jsonb,
            architecture JSONB NOT NULL DEFAULT '[]'::jsonb,
            challenges JSONB NOT NULL DEFAULT '[]'::jsonb,
            learnings JSONB NOT NULL DEFAULT '[]'::jsonb,
            thumbnail_url TEXT,
            cloudinary_public_id TEXT,
            technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
            github_url TEXT,
            live_url TEXT,
            featured BOOLEAN NOT NULL DEFAULT FALSE,
            planet_config JSONB NOT NULL DEFAULT '{"baseColor":"#2E6F40","secondaryColor":"#B5F36B","atmosphereColor":"#9FE855","orbitRadius":6.2,"orbitSpeed":0.18,"size":0.82,"hasRing":false,"hasClouds":true,"initialAngle":1.1}'::jsonb,
            display_order INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_projects_status_order ON projects (status, display_order, id);

          CREATE TABLE IF NOT EXISTS experience (
            id SERIAL PRIMARY KEY,
            company TEXT NOT NULL,
            position TEXT NOT NULL,
            employment_type TEXT NOT NULL DEFAULT 'Project Engineering',
            location TEXT NOT NULL DEFAULT '',
            start_date TEXT NOT NULL DEFAULT '',
            end_date TEXT NOT NULL DEFAULT '',
            currently_working BOOLEAN NOT NULL DEFAULT FALSE,
            period_label TEXT NOT NULL DEFAULT '',
            description TEXT NOT NULL DEFAULT '',
            highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
            technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
            display_order INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_experience_status_order ON experience (status, display_order, id);

          CREATE TABLE IF NOT EXISTS achievements (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            organization TEXT NOT NULL DEFAULT '',
            date TEXT NOT NULL DEFAULT '',
            description TEXT NOT NULL DEFAULT '',
            image_url TEXT,
            cloudinary_public_id TEXT,
            display_order INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_achievements_status_order ON achievements (status, display_order, id);

          CREATE TABLE IF NOT EXISTS social_links (
            id SERIAL PRIMARY KEY,
            platform TEXT NOT NULL,
            url TEXT NOT NULL,
            icon TEXT NOT NULL DEFAULT 'globe',
            display_order INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_social_links_status_order ON social_links (status, display_order, id);

          CREATE TABLE IF NOT EXISTS portfolio_files (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            category TEXT NOT NULL DEFAULT 'Document',
            file_url TEXT NOT NULL,
            cloudinary_public_id TEXT,
            asset_type TEXT NOT NULL DEFAULT 'pdf' CHECK (asset_type IN ('image', 'pdf')),
            file_size_bytes INTEGER NOT NULL DEFAULT 0,
            display_order INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_portfolio_files_status_order ON portfolio_files (status, display_order, id);

          CREATE TABLE IF NOT EXISTS admin_activity_logs (
            id BIGSERIAL PRIMARY KEY,
            admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
            action TEXT NOT NULL,
            entity_type TEXT NOT NULL,
            entity_id TEXT,
            description TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON admin_activity_logs (created_at DESC);
        `);

        await seedInitialCmsData(client);
      } finally {
        client.release();
      }
    })().catch((err) => {
      cmsReadyPromise = null;
      throw err;
    });
  }

  await cmsReadyPromise;
  return true;
}
