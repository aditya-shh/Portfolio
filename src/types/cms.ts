export type PublishStatus = 'draft' | 'published' | 'archived';

export type SkillCategoryName =
  | 'Frontend'
  | 'Backend'
  | 'Database & Storage'
  | 'DevOps & Cloud'
  | 'Programming Languages'
  | 'Tools & Development Environment';

export type SkillLearningStatus = 'Experienced' | 'Learning' | 'Exploring';

export interface ProfileRecord {
  id: number;
  full_name: string;
  brand: string;
  signature: string;
  headline: string;
  role: string;
  learning_focus: string;
  subtitle: string;
  education_short: string;
  location: string;
  email: string;
  phone: string;
  website: string;
  github_username: string;
  bio: string;
  hero_intro: string;
  about_text: string;
  profile_image_url: string | null;
  profile_image_public_id: string | null;
  resume_url: string | null;
  resume_public_id: string | null;
  interests: string[];
  learning_goals: string[];
  philosophy: string[];
  updated_at?: string;
}

export interface EducationRecord {
  id: number;
  degree: string;
  institution: string;
  university: string;
  location: string;
  start_date: string;
  end_date: string;
  currently_studying: boolean;
  period_label: string;
  status_label: string;
  description: string;
  focus_areas: string[];
  display_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface SkillRecord {
  id: number;
  slug: string;
  name: string;
  category: SkillCategoryName;
  description: string;
  proficiency_level: number;
  learning_status: SkillLearningStatus;
  logo_url: string | null;
  logo_public_id: string | null;
  icon_key: string;
  what_i_know: string[];
  practical_usage: string;
  related_projects: string[];
  other_contexts: string[];
  related_skills: string[];
  display_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface CertificateRecord {
  id: number;
  title: string;
  issuer: string;
  issue_date: string;
  expiry_date: string;
  credential_id: string;
  credential_url: string | null;
  certificate_file_url: string;
  cloudinary_public_id: string | null;
  asset_type: 'image' | 'pdf';
  description: string;
  display_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectArchitectureRow {
  layer: string;
  components: string[];
}

export interface ProjectPlanetConfig {
  baseColor: string;
  secondaryColor: string;
  atmosphereColor: string;
  orbitRadius: number;
  orbitSpeed: number;
  size: number;
  hasRing: boolean;
  hasClouds: boolean;
  initialAngle: number;
}

export interface ProjectRecord {
  id: number;
  title: string;
  slug: string;
  tagline: string;
  category: string;
  year: string;
  project_status: string;
  description: string;
  long_description: string;
  problem_statement: string;
  solution: string;
  features: string[];
  architecture: ProjectArchitectureRow[];
  challenges: string[];
  learnings: string[];
  thumbnail_url: string | null;
  cloudinary_public_id: string | null;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  featured: boolean;
  planet_config: ProjectPlanetConfig;
  display_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface ExperienceRecord {
  id: number;
  company: string;
  position: string;
  employment_type: string;
  location: string;
  start_date: string;
  end_date: string;
  currently_working: boolean;
  period_label: string;
  description: string;
  highlights: string[];
  technologies: string[];
  display_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface AchievementRecord {
  id: number;
  title: string;
  organization: string;
  date: string;
  description: string;
  image_url: string | null;
  cloudinary_public_id: string | null;
  display_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface SocialLinkRecord {
  id: number;
  platform: string;
  url: string;
  icon: string;
  display_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface PortfolioFileRecord {
  id: number;
  title: string;
  description: string;
  category: string;
  file_url: string;
  cloudinary_public_id: string | null;
  asset_type: 'image' | 'pdf';
  file_size_bytes: number;
  display_order: number;
  status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface CloudinaryAssetRecord {
  publicId: string;
  url: string;
  resourceType: 'image' | 'raw';
  assetType: 'image' | 'pdf';
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  createdAt: string;
  folder: string;
  attachedTo: string[];
  publishedFileId: number | null;
}

export interface AdminFilesPayload {
  cloudinary: {
    configured: boolean;
    connected: boolean;
    cloudName: string | null;
    totalFiles: number;
    totalBytes: number;
  };
  cloudinaryFiles: CloudinaryAssetRecord[];
  portfolioFiles: PortfolioFileRecord[];
}

export interface PublicPortfolioPayload {
  profile: ProfileRecord | null;
  education: EducationRecord[];
  skills: SkillRecord[];
  certificates: CertificateRecord[];
  projects: ProjectRecord[];
  experience: ExperienceRecord[];
  achievements: AchievementRecord[];
  socialLinks: SocialLinkRecord[];
  files?: PortfolioFileRecord[];
  updatedAt?: string;
}

export interface AdminOverviewPayload {
  counts: {
    publishedProjects: number;
    publishedSkills: number;
    publishedCertificates: number;
    publishedEducation: number;
    publishedExperience: number;
    publishedAchievements: number;
    publishedSocialLinks: number;
    publishedFiles: number;
    draftItems: number;
    totalVisitors: number;
  };
  integrations: {
    databaseConnected: boolean;
    cloudinaryConfigured: boolean;
    cloudinaryConnected?: boolean;
    cloudinaryCloudName?: string | null;
  };
  recentActivity: AdminActivityLogRecord[];
}

export interface AdminActivityLogRecord {
  id: string;
  admin_id: number | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  created_at: string;
}

export interface AuthStatusResponse {
  configured: boolean;
  authenticated: boolean;
  needsBootstrap: boolean;
  admin: { id: number; email: string } | null;
  error?: string;
}
