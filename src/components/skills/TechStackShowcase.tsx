import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ExternalLink, RefreshCw, X } from 'lucide-react';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import type { SkillCategoryName, SkillRecord } from '../../types/cms';
import { TechLogo } from './TechLogo';

interface CategoryDefinition {
  name: SkillCategoryName;
  order: string;
  filterLabel: string;
  title: string;
  description: string;
}

const CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  {
    name: 'Frontend',
    order: '01',
    filterLabel: 'Frontend',
    title: 'Frontend Development',
    description:
      'Building responsive, accessible and interactive user interfaces with modern frontend technologies.',
  },
  {
    name: 'Backend',
    order: '02',
    filterLabel: 'Backend',
    title: 'Backend Development',
    description:
      'Developing scalable server-side applications, APIs, authentication systems and real-time functionality.',
  },
  {
    name: 'Database & Storage',
    order: '03',
    filterLabel: 'Database',
    title: 'Database & Storage',
    description:
      'Designing database structures, managing data and implementing efficient storage solutions.',
  },
  {
    name: 'DevOps & Cloud',
    order: '04',
    filterLabel: 'DevOps',
    title: 'DevOps & Cloud',
    description:
      'Exploring infrastructure, containerization, automation, deployment and cloud technologies.',
  },
  {
    name: 'Programming Languages',
    order: '05',
    filterLabel: 'Languages',
    title: 'Programming Languages',
    description:
      'Programming languages I use or study for application development, problem solving and software engineering.',
  },
  {
    name: 'Tools & Development Environment',
    order: '06',
    filterLabel: 'Tools',
    title: 'Tools & Development Environment',
    description: 'My everyday development tools and productivity environment.',
  },
];

type FilterValue = 'all' | SkillCategoryName;

export function TechStackShowcase() {
  const { skills, projects, loading, error, refreshPortfolio } = usePortfolioData();
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [selectedTech, setSelectedTech] = useState<SkillRecord | null>(null);

  const projectMap = useMemo(() => {
    return new Map(projects.map((p) => [p.slug, p]));
  }, [projects]);

  const skillBySlug = useMemo(() => {
    return new Map(skills.map((s) => [s.slug, s]));
  }, [skills]);

  const categoryDefByName = useMemo(() => {
    return new Map(CATEGORY_DEFINITIONS.map((c) => [c.name, c]));
  }, []);

  const visibleCategories = useMemo(() => {
    return activeFilter === 'all'
      ? CATEGORY_DEFINITIONS
      : CATEGORY_DEFINITIONS.filter((c) => c.name === activeFilter);
  }, [activeFilter]);

  const filteredItems = useMemo(() => {
    return activeFilter === 'all'
      ? skills
      : skills.filter((item) => item.category === activeFilter);
  }, [activeFilter, skills]);

  useEffect(() => {
    if (!selectedTech) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTech(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedTech]);

  const activeCategoryCount = useMemo(() => {
    const present = new Set(skills.map((s) => s.category));
    return present.size || CATEGORY_DEFINITIONS.length;
  }, [skills]);

  const stats = useMemo(
    () => [
      { label: 'Total Technologies', value: skills.length },
      { label: 'Categories', value: activeCategoryCount },
      { label: 'Projects Using Stack', value: projects.length },
    ],
    [skills.length, activeCategoryCount, projects.length],
  );

  const stageColorClass = (stage: SkillRecord['learning_status']) => {
    if (stage === 'Experienced') return 'text-[#477D23] dark:text-[#00FF66]';
    if (stage === 'Exploring') return 'text-[#6D28D9] dark:text-[#A78BFA]';
    return 'text-[#B45309] dark:text-amber-300';
  };

  const stageLabel = (stage: SkillRecord['learning_status']) => {
    if (stage === 'Experienced') return 'Used in Projects';
    if (stage === 'Exploring') return 'Exploring';
    return 'Currently Learning';
  };

  return (
    <section
      aria-labelledby="tech-stack-heading"
      className="min-h-screen bg-[#F7F8F5] dark:bg-[#080A0A] text-[#111612] dark:text-[#F4F7F1] py-12 sm:py-16 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        {/* SECTION HEADER */}
        <header className="space-y-4 max-w-3xl">
          <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#477D23] dark:text-[#00FF66]">
            WHAT I WORK WITH
          </p>
          <div className="space-y-3">
            <h1
              id="tech-stack-heading"
              className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1] text-balance"
            >
              My Tech Stack
            </h1>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="h-0.5 w-24 origin-left bg-[#477D23] dark:bg-[#00FF66] shadow-[0_0_12px_rgba(71,125,35,0.28)] dark:shadow-[0_0_12px_rgba(0,255,102,0.55)]"
              aria-hidden="true"
            />
          </div>
          <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91] leading-relaxed max-w-2xl">
            Technologies and tools I use to design, develop, manage and deploy modern applications.
          </p>
        </header>

        {/* CATEGORY NAVIGATION & ACTIVE COUNT */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E4E8E0] dark:border-[#202824]">
          <div
            role="tablist"
            aria-label="Filter technologies by category"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'all'}
              onClick={() => setActiveFilter('all')}
              className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#477D23] dark:focus-visible:outline-[#00FF66] ${
                activeFilter === 'all'
                  ? 'bg-[#477D23] dark:bg-[#00FF66] text-white dark:text-[#050806] font-semibold'
                  : 'bg-white dark:bg-[#101414] border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1] hover:border-[#477D23]/60 dark:hover:border-[#00FF66]/45'
              }`}
            >
              All
            </button>

            {CATEGORY_DEFINITIONS.map((cat) => {
              const active = activeFilter === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(cat.name)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#477D23] dark:focus-visible:outline-[#00FF66] ${
                    active
                      ? 'bg-[#477D23] dark:bg-[#00FF66] text-white dark:text-[#050806] font-semibold'
                      : 'bg-white dark:bg-[#101414] border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1] hover:border-[#477D23]/60 dark:hover:border-[#00FF66]/45'
                  }`}
                >
                  {cat.filterLabel}
                </button>
              );
            })}
          </div>

          <div className="font-mono text-xs text-[#525C52] dark:text-[#929B91] tabular-nums shrink-0">
            Showing{' '}
            <span className="text-[#477D23] dark:text-[#00FF66] font-semibold">
              {filteredItems.length}
            </span>{' '}
            {filteredItems.length === 1 ? 'technology' : 'technologies'}
            {activeFilter !== 'all' && (
              <span className="text-[#6F7D73]"> / {skills.length} total</span>
            )}
          </div>
        </div>

        {/* LOADING / ERROR / EMPTY / POPULATED STATES */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="h-32 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] animate-pulse p-5"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#525C52] dark:text-[#929B91]">{error}</p>
            <button
              type="button"
              onClick={() => void refreshPortfolio()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#111612] dark:text-[#F4F7F1]">
              No published skills found in this category yet.
            </p>
            <p className="text-xs text-[#525C52] dark:text-[#929B91]">
              Published skills managed from the Owner Dashboard will appear here automatically.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-14"
            >
              {visibleCategories.map((category) => {
                const categoryItems = filteredItems.filter(
                  (item) => item.category === category.name,
                );
                if (categoryItems.length === 0) return null;

                return (
                  <section
                    key={category.name}
                    aria-labelledby={`cat-${category.order}`}
                    className="space-y-5"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2 pb-3 border-b border-[#E4E8E0] dark:border-[#202824]">
                      <div className="space-y-1">
                        <h2
                          id={`cat-${category.order}`}
                          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]"
                        >
                          <span className="font-mono text-sm text-[#477D23] dark:text-[#00FF66] mr-2.5">
                            {category.order}.
                          </span>
                          {category.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#525C52] dark:text-[#929B91] max-w-2xl">
                          {category.description}
                        </p>
                      </div>

                      <div className="font-mono text-xs text-[#525C52] dark:text-[#7C8B80] tabular-nums shrink-0">
                        {categoryItems.length} {categoryItems.length === 1 ? 'item' : 'items'}
                      </div>
                    </div>

                    {category.name === 'DevOps & Cloud' && (
                      <p className="font-mono text-xs text-[#525C52] dark:text-[#929B91]">
                        Honesty note:{' '}
                        <span className="text-[#477D23] dark:text-[#00FF66] font-medium">
                          Used in Projects
                        </span>{' '}
                        marks tools applied in live deployments, while{' '}
                        <span className="text-[#B45309] dark:text-amber-300 font-medium">
                          Currently Learning
                        </span>{' '}
                        marks infrastructure I am actively studying.
                      </p>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
                      {categoryItems.map((tech, index) => (
                        <motion.button
                          key={tech.id}
                          type="button"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.22,
                            delay: Math.min(index * 0.02, 0.16),
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          onClick={() => setSelectedTech(tech)}
                          className="group text-left rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:border-[#477D23] dark:hover:border-[#00FF66]/75 hover:shadow-md dark:hover:shadow-[0_0_24px_rgba(0,255,102,0.14)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#477D23] dark:focus-visible:outline-[#00FF66]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="w-11 h-11 rounded-lg border border-[#E4E8E0] dark:border-white/10 bg-[#F7F8F5] dark:bg-[#141A17] flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-hover:border-[#477D23]/50 dark:group-hover:border-[#00FF66]/40">
                              <TechLogo
                                iconKey={tech.icon_key}
                                name={tech.name}
                                logoUrl={tech.logo_url}
                                className="w-6 h-6"
                              />
                            </div>
                            <ArrowUpRight
                              className="w-4 h-4 text-[#525C52] dark:text-[#6F7D73] opacity-0 group-hover:opacity-100 group-hover:text-[#477D23] dark:group-hover:text-[#00FF66] transition-all duration-200"
                              aria-hidden="true"
                            />
                          </div>

                          <div className="space-y-1">
                            <h3 className="font-display text-sm sm:text-base font-semibold text-[#111612] dark:text-[#E8EFE9] group-hover:text-[#477D23] dark:group-hover:text-[#00FF66] transition-colors">
                              {tech.name}
                            </h3>
                            <p className="text-[11px] font-mono text-[#525C52] dark:text-[#7C8B80] leading-snug">
                              {category.filterLabel}
                              <span aria-hidden="true"> · </span>
                              <span className={stageColorClass(tech.learning_status)}>
                                {stageLabel(tech.learning_status)}
                              </span>
                            </p>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </section>
                );
              })}
            </motion.div>
          </AnimatePresence>
        )}

        {/* BOTTOM STATISTICS AREA */}
        <section
          aria-label="Technology stack summary"
          className="pt-8 border-t border-[#E4E8E0] dark:border-[#202824] grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] px-5 py-4 flex items-center justify-between gap-4"
            >
              <span className="font-mono text-xs text-[#525C52] dark:text-[#929B91]">
                {stat.label}
              </span>
              <span className="font-display text-2xl sm:text-3xl font-bold text-[#477D23] dark:text-[#00FF66] tabular-nums">
                {stat.value}
              </span>
            </div>
          ))}
        </section>
      </div>

      {/* INTERACTIVE TECHNOLOGY DETAIL MODAL */}
      <AnimatePresence>
        {selectedTech && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelectedTech(null)}
            className="fixed inset-0 z-50 bg-black/65 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="tech-modal-title"
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#E4E8E0] dark:border-[#00FF66]/40 bg-white dark:bg-[#0A0E0C]/95 backdrop-blur-md p-6 sm:p-7 space-y-6 shadow-2xl dark:shadow-[0_0_40px_rgba(0,255,102,0.12)]"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E8E0] dark:border-white/10">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl border border-[#E4E8E0] dark:border-white/10 bg-[#F7F8F5] dark:bg-[#111714] flex items-center justify-center shrink-0">
                    <TechLogo
                      iconKey={selectedTech.icon_key}
                      name={selectedTech.name}
                      logoUrl={selectedTech.logo_url}
                      className="w-7 h-7"
                    />
                  </div>
                  <div>
                    <h2
                      id="tech-modal-title"
                      className="font-display text-xl sm:text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]"
                    >
                      {selectedTech.name}
                    </h2>
                    <p className="text-xs font-mono text-[#525C52] dark:text-[#929B91] mt-0.5">
                      Category: {categoryDefByName.get(selectedTech.category)?.title ?? selectedTech.category}
                      <span aria-hidden="true"> · </span>
                      <span className={stageColorClass(selectedTech.learning_status)}>
                        {stageLabel(selectedTech.learning_status)}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedTech(null)}
                  aria-label="Close technology details"
                  className="w-9 h-9 rounded-lg border border-[#E4E8E0] dark:border-white/10 bg-[#F7F8F5] dark:bg-[#111714] text-[#525C52] dark:text-[#98A69B] hover:text-[#111612] dark:hover:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#00FF66]/60 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {selectedTech.description && (
                <p className="text-sm text-[#353E36] dark:text-[#DCE4DD] leading-relaxed">
                  {selectedTech.description}
                </p>
              )}

              {selectedTech.what_i_know.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[#477D23] dark:text-[#00FF66]">
                    What I Know
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#525C52] dark:text-[#B7C3B9]">
                    {selectedTech.what_i_know.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="text-[#477D23] dark:text-[#00FF66] mt-0.5" aria-hidden="true">
                          -
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedTech.practical_usage && (
                <div className="space-y-1.5">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[#477D23] dark:text-[#00FF66]">
                    Practical Usage
                  </h3>
                  <p className="text-sm text-[#525C52] dark:text-[#B7C3B9] leading-relaxed">
                    {selectedTech.practical_usage}
                  </p>
                </div>
              )}

              {(selectedTech.related_projects.length > 0 ||
                selectedTech.other_contexts.length > 0) && (
                <div className="space-y-2.5 pt-2 border-t border-[#E4E8E0] dark:border-white/10">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[#477D23] dark:text-[#00FF66]">
                    Used In
                  </h3>
                  <div className="space-y-2">
                    {selectedTech.related_projects.map((slugOrName) => {
                      const project = projectMap.get(slugOrName);
                      if (!project) {
                        return (
                          <div
                            key={slugOrName}
                            className="rounded-lg border border-[#E4E8E0] dark:border-white/10 bg-[#F7F8F5] dark:bg-[#101512]/70 px-3.5 py-2 text-xs font-mono text-[#525C52] dark:text-[#B7C3B9]"
                          >
                            {slugOrName}
                          </div>
                        );
                      }
                      return (
                        <div
                          key={project.slug}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E4E8E0] dark:border-white/10 bg-[#F7F8F5] dark:bg-[#101512] px-3.5 py-2.5"
                        >
                          <Link
                            to={`/projects/${project.slug}`}
                            onClick={() => setSelectedTech(null)}
                            className="text-sm font-medium text-[#111612] dark:text-[#F4F7F1] hover:text-[#477D23] dark:hover:text-[#00FF66] transition-colors inline-flex items-center gap-1.5"
                          >
                            <span>{project.title}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>

                          <div className="flex items-center gap-3 text-xs font-mono">
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#477D23] dark:text-[#00FF66] hover:underline inline-flex items-center gap-1"
                              >
                                <span>Live</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#525C52] dark:text-[#98A69B] hover:text-[#111612] dark:hover:text-[#F4F7F1] hover:underline inline-flex items-center gap-1"
                              >
                                <span>GitHub</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {selectedTech.other_contexts.map((ctx) => (
                      <div
                        key={ctx}
                        className="rounded-lg border border-[#E4E8E0] dark:border-white/10 bg-[#F7F8F5] dark:bg-[#101512]/70 px-3.5 py-2 text-xs font-mono text-[#525C52] dark:text-[#B7C3B9]"
                      >
                        {ctx}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedTech.related_skills.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[#E4E8E0] dark:border-white/10">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[#477D23] dark:text-[#00FF66]">
                    Related Technologies
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTech.related_skills.map((relSlug) => {
                      const rel = skillBySlug.get(relSlug);
                      if (!rel) return null;
                      return (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => setSelectedTech(rel)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E4E8E0] dark:border-white/10 bg-[#F7F8F5] dark:bg-[#111714] text-xs font-mono text-[#111612] dark:text-[#DCE4DD] hover:border-[#477D23] dark:hover:border-[#00FF66]/70 hover:text-[#477D23] dark:hover:text-[#00FF66] transition-colors cursor-pointer"
                        >
                          <TechLogo
                            iconKey={rel.icon_key}
                            name={rel.name}
                            logoUrl={rel.logo_url}
                            className="w-3.5 h-3.5"
                          />
                          <span>{rel.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
