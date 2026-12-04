import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  MapPin,
  Orbit,
  RotateCcw,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useAppContext } from '../context/ThemeContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { HeroPortrait25D } from '../components/home/HeroPortrait25D';
import { InteractiveComputerSection } from '../components/home/InteractiveComputerSection';
import { DeveloperTerminal } from '../components/terminal/DeveloperTerminal';
import { DigitalIdentityCard } from '../components/identity/DigitalIdentityCard';
import { GitHubActivitySection } from '../components/github/GitHubActivitySection';

export function HomePage() {
  const { replayIntro, prefersReducedMotion } = useAppContext();
  const { profile, projects, skills, socialLinks, loading } = usePortfolioData();

  const brand = profile?.brand || '</Aditya>';
  const fullName = profile?.full_name || 'Aditya Raj Shah';
  const role = profile?.role || 'Full-Stack Web Developer';
  const subtitle = profile?.subtitle || 'DevOps Learner | BE Computer Engineering Student';
  const heroIntro =
    profile?.hero_intro ||
    'I build modern web applications, develop practical software solutions, and explore the technologies behind reliable, scalable applications.';
  const intro =
    profile?.bio ||
    'I build modern web applications and practical digital experiences, while continuously expanding my knowledge of DevOps, cloud infrastructure, and software engineering.';
  const location = profile?.location || 'Kathmandu, Nepal';
  const educationShort = profile?.education_short || 'BE Computer Engineering · NCIT';

  const githubUrl =
    socialLinks.find((s) => s.platform.toLowerCase().includes('github'))?.url ||
    `https://github.com/${profile?.github_username || 'adityashah01'}`;
  const linkedinUrl =
    socialLinks.find((s) => s.platform.toLowerCase().includes('linkedin'))?.url || '';

  const comfortableSkills = skills
    .filter((s) => s.learning_status === 'Experienced')
    .slice(0, 8);
  const learningSkills = skills.filter((s) => s.learning_status === 'Learning').slice(0, 8);
  const exploringSkills = skills.filter((s) => s.learning_status === 'Exploring').slice(0, 8);

  const featuredProjects =
    projects.filter((p) => p.featured).length > 0
      ? projects.filter((p) => p.featured)
      : projects;

  return (
    <div className="bg-cyber-grid">
      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="font-mono text-sm text-[#477D23] dark:text-[#B5F36B]">
                {brand} · {fullName}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1] text-balance">
                {role}
              </h1>
              <p className="text-sm sm:text-base font-medium text-[#477D23] dark:text-[#B5F36B]">
                {subtitle}
              </p>
              <p className="text-base sm:text-lg text-[#525C52] dark:text-[#929B91] leading-relaxed max-w-xl">
                {heroIntro}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm font-mono text-[#525C52] dark:text-[#929B91]">
              <span className="inline-flex items-center gap-1.5 text-[#111612] dark:text-[#F4F7F1]">
                <MapPin className="w-3.5 h-3.5 text-[#477D23] dark:text-[#B5F36B]" />
                {location}
              </span>
              <span aria-hidden="true">·</span>
              <span>{educationShort}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <span>Explore Projects</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/resume"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                <span>View Resume</span>
              </Link>
            </div>

            <div className="flex items-center gap-4 pt-2 text-sm">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#525C52] dark:text-[#929B91] hover:text-[#477D23] dark:hover:text-[#B5F36B] transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              )}
              {linkedinUrl && (
                <>
                  <span className="text-[#E4E8E0] dark:text-[#202824]" aria-hidden="true">
                    /
                  </span>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#525C52] dark:text-[#929B91] hover:text-[#477D23] dark:hover:text-[#B5F36B] transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                </>
              )}
              {!prefersReducedMotion && (
                <>
                  <span className="text-[#E4E8E0] dark:text-[#202824]" aria-hidden="true">
                    /
                  </span>
                  <button
                    type="button"
                    onClick={replayIntro}
                    className="inline-flex items-center gap-1.5 text-[#525C52] dark:text-[#929B91] hover:text-[#477D23] dark:hover:text-[#B5F36B] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay Intro</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroPortrait25D />
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              to: '/projects',
              icon: Orbit,
              title: 'Project Galaxy',
              desc: 'Realistic 3D planetary showcase and engineering case studies.',
            },
            {
              to: '/skills',
              icon: Sparkles,
              title: 'Tech Stack',
              desc: 'Interactive stack showcase across Frontend, Backend, Database, and DevOps.',
            },
            {
              to: '/certificates',
              icon: Award,
              title: 'Certificate Wall',
              desc: 'Framed gallery mounts with zoomable document inspection.',
            },
            {
              to: '/terminal',
              icon: Terminal,
              title: 'Command Center',
              desc: 'Query profile, projects, and GitHub via CLI commands.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white/95 dark:bg-[#101414]/95 p-5 hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5 text-[#477D23] dark:text-[#B5F36B]" />
                  <ArrowUpRight className="w-4 h-4 text-[#525C52] dark:text-[#929B91] group-hover:text-[#477D23] dark:group-hover:text-[#B5F36B] transition-colors" />
                </div>
                <h2 className="mt-3 font-display text-base font-semibold text-[#111612] dark:text-[#F4F7F1]">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs text-[#525C52] dark:text-[#929B91] leading-relaxed">
                  {item.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <InteractiveComputerSection />

      {/* FEATURED PROJECTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#E4E8E0] dark:border-[#202824]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">Selected Work</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
              Featured Engineering Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#477D23] dark:text-[#B5F36B] hover:underline underline-offset-4"
          >
            <span>Open 3D Project Galaxy</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && featuredProjects.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-56 rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] animate-pulse"
              />
            ))}
          </div>
        ) : featuredProjects.length === 0 ? (
          <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-8 text-center text-sm text-[#525C52] dark:text-[#929B91]">
            No published projects yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredProjects.map((project) => (
              <article
                key={project.slug}
                className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    <span>
                      {project.category} · {project.year}
                    </span>
                    <span className="text-[#477D23] dark:text-[#B5F36B]">{project.status}</span>
                  </div>
                  <Link to={`/projects/${project.slug}`} className="group block mt-2">
                    <h3 className="font-display text-xl font-bold text-[#111612] dark:text-[#F4F7F1] group-hover:text-[#477D23] dark:group-hover:text-[#B5F36B] transition-colors">
                      {project.title}
                    </h3>
                  </Link>
                  <p className="mt-2 text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                    {project.description}
                  </p>
                  <p className="mt-3 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    {project.techStack.join(' · ')}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E4E8E0] dark:border-[#202824] flex flex-wrap items-center gap-3">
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#477D23] dark:text-[#B5F36B] hover:underline underline-offset-4 ml-auto"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* TECH STACK + DIGITAL IDENTITY CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#E4E8E0] dark:border-[#202824]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
                Technical Capabilities
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
                Core Stack &amp; Active Learning
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#525C52] dark:text-[#929B91] leading-relaxed max-w-2xl">
                {intro}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#111612] dark:text-[#F4F7F1]">
                    Comfortable Using
                  </h3>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#477D23]/10 dark:bg-[#B5F36B]/10 text-[#477D23] dark:text-[#B5F36B]">
                    Core
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {comfortableSkills.map((s) => (
                    <span
                      key={s.id}
                      className="px-2 py-0.5 rounded-md border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#0B0E0D] text-[11px] font-mono text-[#111612] dark:text-[#F4F7F1]"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#111612] dark:text-[#F4F7F1]">
                    Currently Learning
                  </h3>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#D97706]/10 dark:bg-[#FBBF24]/10 text-[#B45309] dark:text-[#FBBF24]">
                    Active
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {learningSkills.map((s) => (
                    <span
                      key={s.id}
                      className="px-2 py-0.5 rounded-md border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#0B0E0D] text-[11px] font-mono text-[#111612] dark:text-[#F4F7F1]"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#111612] dark:text-[#F4F7F1]">
                    Exploring
                  </h3>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#7C3AED]/10 dark:bg-[#A78BFA]/10 text-[#6D28D9] dark:text-[#A78BFA]">
                    R&amp;D
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {exploringSkills.length > 0 ? (
                    exploringSkills.map((s) => (
                      <span
                        key={s.id}
                        className="px-2 py-0.5 rounded-md border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#0B0E0D] text-[11px] font-mono text-[#111612] dark:text-[#F4F7F1]"
                      >
                        {s.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#525C52] dark:text-[#929B91]">
                      Cloud &amp; container tooling
                    </span>
                  )}
                </div>
              </div>
            </div>

            <Link
              to="/skills"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#477D23] dark:text-[#B5F36B] hover:underline underline-offset-4"
            >
              <span>Explore Interactive Tech Stack</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <DigitalIdentityCard />
          </div>
        </div>
      </section>

      {/* COMMAND CENTER PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#E4E8E0] dark:border-[#202824]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
              Interactive CLI
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
              Developer Command Center
            </h2>
          </div>
          <Link
            to="/terminal"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#477D23] dark:text-[#B5F36B] hover:underline underline-offset-4"
          >
            <span>Open Fullscreen Terminal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <DeveloperTerminal compact />
      </section>

      {/* GITHUB INTEGRATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#E4E8E0] dark:border-[#202824]">
        <GitHubActivitySection />
      </section>

      {/* CONTACT CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[#E4E8E0] dark:border-[#202824]">
        <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">Get In Touch</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
              Looking for an engineering intern or full-stack collaborator?
            </h2>
            <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91]">
              Reach out directly via email or send a message through the contact form.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity"
            >
              <span>Contact {fullName.split(' ')[0]}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/resume"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
            >
              <span>Resume</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
