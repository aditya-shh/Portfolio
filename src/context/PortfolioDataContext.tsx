import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AchievementRecord,
  CertificateRecord,
  EducationRecord,
  ExperienceRecord,
  PortfolioFileRecord,
  ProfileRecord,
  PublicPortfolioPayload,
  SkillRecord,
  SocialLinkRecord,
} from '../types/cms';
import type { ProjectItem } from '../types/portfolio';

interface PortfolioDataContextValue {
  loading: boolean;
  error: string | null;
  profile: ProfileRecord | null;
  education: EducationRecord[];
  skills: SkillRecord[];
  certificates: CertificateRecord[];
  projects: ProjectItem[];
  experience: ExperienceRecord[];
  achievements: AchievementRecord[];
  socialLinks: SocialLinkRecord[];
  files: PortfolioFileRecord[];
  refreshPortfolio: () => Promise<void>;
}

const PortfolioDataContext = createContext<PortfolioDataContextValue | null>(null);

function mapProjectRecordToItem(row: PublicPortfolioPayload['projects'][number]): ProjectItem {
  const planet = row.planet_config || {
    baseColor: '#2E6F40',
    secondaryColor: '#B5F36B',
    atmosphereColor: '#9FE855',
    orbitRadius: 6.2,
    orbitSpeed: 0.14,
    size: 0.82,
    hasRing: false,
    hasClouds: true,
    initialAngle: 1.0,
  };

  return {
    slug: row.slug,
    title: row.title,
    tagline: row.tagline,
    category: (row.category as ProjectItem['category']) || 'Full-Stack',
    status: (row.project_status as ProjectItem['status']) || 'Completed',
    year: row.year,
    featured: Boolean(row.featured),
    description: row.description,
    problemStatement: row.problem_statement || row.description,
    solution: row.solution || row.long_description || row.description,
    features: Array.isArray(row.features) ? row.features : [],
    architecture: Array.isArray(row.architecture) ? row.architecture : [],
    techStack: Array.isArray(row.technologies) ? row.technologies : [],
    challenges: Array.isArray(row.challenges) ? row.challenges : [],
    learnings: Array.isArray(row.learnings) ? row.learnings : [],
    githubUrl: row.github_url || null,
    liveUrl: row.live_url || null,
    screenshotUrl: row.thumbnail_url || null,
    planet,
  };
}

export function PortfolioDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicPortfolioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState(0);

  const fetchPortfolio = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch('/api/public/portfolio', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Unable to load portfolio content from server.');
      }
      const payload = (await res.json()) as PublicPortfolioPayload;
      setData(payload);
      setError(null);
      setLastFetchedAt(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPortfolio(true);
  }, [fetchPortfolio]);

  useEffect(() => {
    const onFocus = () => {
      if (Date.now() - lastFetchedAt > 15000) {
        void fetchPortfolio(false);
      }
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [fetchPortfolio, lastFetchedAt]);

  const mappedProjects = useMemo(() => {
    if (!data?.projects) return [];
    return data.projects.map(mapProjectRecordToItem);
  }, [data?.projects]);

  const value = useMemo<PortfolioDataContextValue>(
    () => ({
      loading,
      error,
      profile: data?.profile ?? null,
      education: data?.education ?? [],
      skills: data?.skills ?? [],
      certificates: data?.certificates ?? [],
      projects: mappedProjects,
      experience: data?.experience ?? [],
      achievements: data?.achievements ?? [],
      socialLinks: data?.socialLinks ?? [],
      files: data?.files ?? [],
      refreshPortfolio: () => fetchPortfolio(false),
    }),
    [loading, error, data, mappedProjects, fetchPortfolio],
  );

  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData(): PortfolioDataContextValue {
  const ctx = useContext(PortfolioDataContext);
  if (!ctx) {
    throw new Error('usePortfolioData must be used inside PortfolioDataProvider');
  }
  return ctx;
}
