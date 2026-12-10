import { Link, useParams } from 'react-router-dom';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { ArrowLeft, ExternalLink, Github, Layers } from 'lucide-react';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { projects, loading } = usePortfolioData();
  const project = projects.find((p) => p.slug === slug);

  if (loading && !project) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="h-64 rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] animate-pulse" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#111612] dark:text-[#F4F7F1]">
          Project Not Found
        </h1>
        <p className="text-sm text-[#525C52] dark:text-[#929B91]">
          The requested case study does not exist or is not published.
        </p>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
      <div className="space-y-4">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#525C52] dark:text-[#929B91] hover:text-[#477D23] dark:hover:text-[#B5F36B] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Projects</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span>{project.year}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#477D23] dark:text-[#B5F36B]">{project.status}</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
          {project.title}
        </h1>
        <p className="text-lg text-[#525C52] dark:text-[#929B91] max-w-3xl leading-relaxed">
          {project.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Live Demo</span>
            </a>
          ) : (
            <span className="px-4 py-2.5 rounded-xl text-xs font-mono border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91]">
              Demo coming soon
            </span>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#111612] dark:bg-[#F4F7F1] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity"
            >
              <Github className="w-4 h-4" />
              <span>Source Code</span>
            </a>
          )}
        </div>
      </div>

      {/* Problem & Solution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#E4E8E0] dark:border-[#202824]">
        <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#111612] dark:text-[#F4F7F1]">
            01. Problem Statement
          </h2>
          <p className="text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
            {project.problemStatement}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#111612] dark:text-[#F4F7F1]">
            02. Engineering Solution
          </h2>
          <p className="text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
            {project.solution}
          </p>
        </div>
      </div>

      {/* Architecture Schematic & Screenshot */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#477D23] dark:text-[#B5F36B]" />
          <h2 className="font-display text-xl font-bold text-[#111612] dark:text-[#F4F7F1]">
            System Architecture &amp; Stack
          </h2>
        </div>

        {project.screenshotUrl && (
          <div className="rounded-2xl overflow-hidden border border-[#E4E8E0] dark:border-[#202824]">
            <img
              src={project.screenshotUrl}
              alt={`${project.title} screenshot`}
              referrerPolicy="no-referrer"
              className="w-full h-auto object-cover"
            />
          </div>
        )}

        {project.architecture.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {project.architecture.map((layer, idx) => (
              <div
                key={layer.layer}
                className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 space-y-3"
              >
                <div className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
                  Layer 0{idx + 1}
                </div>
                <h3 className="font-display text-base font-semibold text-[#111612] dark:text-[#F4F7F1]">
                  {layer.layer}
                </h3>
                <ul className="space-y-1.5 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                  {layer.components.map((c) => (
                    <li key={c}>· {c}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-[#525C52] dark:text-[#929B91]">Technology Stack</span>
          <span className="text-[#111612] dark:text-[#F4F7F1]">
            {project.techStack.join(' · ')}
          </span>
        </div>
      </section>

      {/* Features, Challenges & Learnings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#E4E8E0] dark:border-[#202824]">
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#111612] dark:text-[#F4F7F1]">
            Key Features
          </h2>
          <ul className="space-y-2 text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
            {project.features.map((f) => (
              <li key={f}>· {f}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#111612] dark:text-[#F4F7F1]">
            Engineering Challenges
          </h2>
          <ul className="space-y-2 text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
            {project.challenges.map((c) => (
              <li key={c}>· {c}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#111612] dark:text-[#F4F7F1]">
            Learnings
          </h2>
          <ul className="space-y-2 text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
            {project.learnings.map((l) => (
              <li key={l}>· {l}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
