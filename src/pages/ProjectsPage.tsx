import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { ProjectGalaxy3D } from '../components/three/ProjectGalaxy3D';
import { ThreeErrorBoundary } from '../components/three/ThreeErrorBoundary';
import { ArrowUpRight, ExternalLink, Github, LayoutGrid, Orbit, Search } from 'lucide-react';

export function ProjectsPage() {
  const { projects, loading } = usePortfolioData();
  const [viewMode, setViewMode] = useState<'galaxy' | 'grid'>('galaxy');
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
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [projects, search, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
            Software &amp; Hardware Builds
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
            Project Galaxy &amp; Case Studies
          </h1>
          <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91] max-w-2xl">
            Explore projects inside the interactive 3D planetary galaxy or inspect live demos, source code, and architecture details below.
          </p>
        </div>

        {/* Interactive View Switch */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] self-start">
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
            <span>Grid List</span>
          </button>
        </div>
      </div>

      {/* 3D Galaxy View */}
      {viewMode === 'galaxy' && projects.length > 0 && (
        <ThreeErrorBoundary fallback={null}>
          <ProjectGalaxy3D projects={projects} />
        </ThreeErrorBoundary>
      )}

      {/* Search & Filter Controls */}
      <div className="space-y-6 pt-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#525C52] dark:text-[#929B91] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or technologies..."
              aria-label="Search projects"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] text-sm text-[#111612] dark:text-[#F4F7F1] placeholder:text-[#929B91] focus:outline-none focus:border-[#477D23] dark:focus:border-[#B5F36B]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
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

        {/* Accessible Project Grid */}
        {loading && projects.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-56 rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] animate-pulse"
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
                className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 flex flex-col justify-between hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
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
                    <span className="text-[#477D23] dark:text-[#B5F36B]">{project.status}</span>
                  </div>
                  <Link to={`/projects/${project.slug}`} className="group block mt-2">
                    <h2 className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1] group-hover:text-[#477D23] dark:group-hover:text-[#B5F36B] transition-colors">
                      {project.title}
                    </h2>
                  </Link>
                  <p className="mt-1 text-sm font-medium text-[#525C52] dark:text-[#929B91]">
                    {project.tagline}
                  </p>
                  <p className="mt-3 text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                    {project.description}
                  </p>
                  <p className="mt-3 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    {project.techStack.join(' · ')}
                  </p>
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
                      Demo coming soon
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
                    <span>Read Case Study</span>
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
