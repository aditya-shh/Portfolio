import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { ProjectGalaxy3D } from '../components/three/ProjectGalaxy3D';
import { ThreeErrorBoundary } from '../components/three/ThreeErrorBoundary';
import { ArrowUpRight, ExternalLink, Github, LayoutGrid, Orbit, Search } from 'lucide-react';

interface ProjectsPageProps {
  isMiniProjectsView?: boolean;
}

export function ProjectsPage({ isMiniProjectsView = false }: ProjectsPageProps) {
  const { projects, loading } = usePortfolioData();
  const [viewMode, setViewMode] = useState<'galaxy' | 'grid'>('grid');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const distinct = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...distinct];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const matchesMini = isMiniProjectsView
        ? p.category.toLowerCase().includes('mini') ||
          p.category.toLowerCase().includes('experiment') ||
          p.tagline.toLowerCase().includes('experiment') ||
          !p.featured
        : true;
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesMini && matchesSearch;
    });
  }, [projects, search, category, isMiniProjectsView]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B] tracking-wide">
            {isMiniProjectsView ? 'Explorations & Experiments' : 'Software & Hardware Builds'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
            {isMiniProjectsView ? 'Mini Projects & Experiments' : 'Projects & Case Studies'}
          </h1>
          <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91] max-w-2xl leading-relaxed">
            {isMiniProjectsView
              ? 'Smaller software utilities, research prototypes, and focused engineering experiments built during learning and hackathons.'
              : 'Production builds, systems architecture, and engineering experiments. Switch to 3D Galaxy for planetary exploration or browse the clean grid view below.'}
          </p>
          <div className="pt-1 flex items-center gap-3 text-xs font-mono">
            {isMiniProjectsView ? (
              <Link to="/projects" className="text-[#477D23] dark:text-[#B5F36B] hover:underline">
                ← View All Featured Projects
              </Link>
            ) : (
              <Link to="/mini-projects" className="text-[#477D23] dark:text-[#B5F36B] hover:underline">
                → View Mini Projects &amp; Experiments
              </Link>
            )}
          </div>
        </div>

        {/* View Mode Toggle Switch */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] shadow-sm self-start">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'grid'
                ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                : 'text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grid View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('galaxy')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'galaxy'
                ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                : 'text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1]'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span>3D Galaxy</span>
          </button>
        </div>
      </div>

      {/* Optional 3D Galaxy View */}
      {viewMode === 'galaxy' && projects.length > 0 && (
        <ThreeErrorBoundary fallback={null}>
          <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] overflow-hidden shadow-sm">
            <ProjectGalaxy3D projects={projects} />
          </div>
        </ThreeErrorBoundary>
      )}

      {/* Search & Filter Controls */}
      <div className="space-y-6 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#525C52] dark:text-[#929B91] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or stack..."
              aria-label="Search projects"
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] text-sm text-[#111612] dark:text-[#F4F7F1] placeholder:text-[#929B91] focus:outline-none focus:border-[#477D23] dark:focus:border-[#B5F36B] shadow-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  category === cat
                    ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                    : 'bg-white dark:bg-[#101414] border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Accessible, Clean Project Grid */}
        {loading && projects.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] animate-pulse"
              />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-8 text-center text-sm text-[#525C52] dark:text-[#929B91]">
            No projects match your current search or filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((project) => (
              <article
                key={project.slug}
                className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 flex flex-col justify-between hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <div>
                  {project.screenshotUrl && (
                    <div className="mb-4 aspect-[16/9] rounded-xl overflow-hidden border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#080A0A]">
                      <img
                        src={project.screenshotUrl}
                        alt={`${project.title} preview`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    <span>
                      {project.category} · {project.year}
                    </span>
                    <span className="text-[#477D23] dark:text-[#B5F36B] font-medium">{project.status}</span>
                  </div>
                  <Link to={`/projects/${project.slug}`} className="group block mt-2">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111612] dark:text-[#F4F7F1] group-hover:text-[#477D23] dark:group-hover:text-[#B5F36B] transition-colors">
                      {project.title}
                    </h2>
                  </Link>
                  <p className="mt-1 text-sm font-medium text-[#525C52] dark:text-[#929B91]">
                    {project.tagline}
                  </p>
                  <p className="mt-2 text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed line-clamp-3">
                    {project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded-md border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#0B0E0D] text-[11px] font-mono text-[#111612] dark:text-[#F4F7F1]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E4E8E0] dark:border-[#202824] flex flex-wrap items-center gap-3">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Live Demo</span>
                    </a>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg text-xs font-mono border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91]">
                      Demo in repo
                    </span>
                  )}

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Source Code</span>
                    </a>
                  )}

                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#477D23] dark:text-[#B5F36B] hover:underline underline-offset-4 whitespace-nowrap ml-auto"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
