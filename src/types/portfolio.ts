export type SkillCategory = 'Frontend' | 'Backend' | 'Database' | 'DevOps & Tools';

export type SkillProficiency = 'comfortable' | 'learning' | 'exploring';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  status: SkillProficiency;
  usage: string;
  projects: string[];
}

export type ProjectStatus = 'Completed' | 'In Progress' | 'Hardware Prototype';

export interface ProjectArchitectureLayer {
  layer: string;
  components: string[];
}

export interface ProjectItem {
  slug: string;
  title: string;
  tagline: string;
  category: 'Full-Stack' | 'IoT & Hardware' | 'Web Platform' | 'Developer Utility';
  status: ProjectStatus;
  year: string;
  featured: boolean;
  description: string;
  problemStatement: string;
  solution: string;
  features: string[];
  architecture: ProjectArchitectureLayer[];
  techStack: string[];
  challenges: string[];
  learnings: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  screenshotUrl: string | null;
  planet: {
    baseColor: string;
    secondaryColor: string;
    atmosphereColor: string;
    orbitRadius: number;
    orbitSpeed: number;
    size: number;
    hasRing: boolean;
    hasClouds: boolean;
    initialAngle: number;
  };
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issueDate?: string;
  assetUrl: string;
  assetType: 'image' | 'pdf';
  verificationUrl?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  university: string;
  location: string;
  period: string;
  status: string;
  focusAreas: string[];
}

export interface ExperienceMilestone {
  id: string;
  title: string;
  context: string;
  period: string;
  type: 'Project Engineering' | 'Academic & Technical';
  summary: string;
  highlights: string[];
  technologies: string[];
}

export interface GitHubDataPayload {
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
  cached?: boolean;
  stale?: boolean;
  fetchedAt?: string;
}
