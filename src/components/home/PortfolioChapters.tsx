import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  FolderGit2,
  Github,
  Globe,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Send,
  ShieldCheck,
  Terminal,
  Twitter,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAppContext } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { soundEngine } from '../../lib/audio';
import type { CertificateRecord, SkillRecord } from '../../types/cms';

const SKILL_FILTERS = [
  'All',
  'Frontend',
  'Backend',
  'Database & Storage',
  'DevOps & Cloud',
  'Programming Languages',
  'Tools',
] as const;

function renderSocialIcon(iconName: string) {
  const key = iconName.toLowerCase();
  if (key.includes('github')) return <Github className="w-4 h-4" />;
  if (key.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
  if (key.includes('mail')) return <Mail className="w-4 h-4" />;
  if (key.includes('twitter') || key === 'x') return <Twitter className="w-4 h-4" />;
  return <Globe className="w-4 h-4" />;
}

export function PortfolioChapters() {
  const { prefersReducedMotion } = useAppContext();
  const {
    profile,
    education,
    skills,
    certificates,
    projects,
    experience,
    achievements,
    socialLinks,
    loading,
  } = usePortfolioData();

  const [skillFilter, setSkillFilter] = useState<(typeof SKILL_FILTERS)[number]>('All');
  const [selectedSkill, setSelectedSkill] = useState<SkillRecord | null>(null);
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);
  const [certZoom, setCertZoom] = useState(1);

  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const fullName = profile?.full_name || 'Aditya Raj Shah';
  const contactEmail = profile?.email || 'adityaraj.shh@gmail.com';
  const contactLocation = profile?.location || 'Kathmandu, Nepal';
  const githubUsername = profile?.github_username || 'adityashah01';
  const bio =
    profile?.bio ||
    'Computer Engineering undergraduate passionate about full-stack web engineering, Linux systems, and cloud infrastructure.';
  const aboutText =
    profile?.about_text ||
    'I focus on designing resilient backend APIs, clean interactive user interfaces, and automated deployment pipelines.';
  const interests =
    profile?.interests && profile.interests.length > 0
      ? profile.interests
      : ['Full-Stack Architecture', 'DevOps & Containers', 'Systems & Security'];
  const learningGoals =
    profile?.learning_goals && profile.learning_goals.length > 0
      ? profile.learning_goals
      : ['Production Kubernetes orchestration', 'Zero-trust backend design', 'Distributed telemetry'];
  const philosophy =
    profile?.philosophy && profile.philosophy.length > 0
      ? profile.philosophy
      : [
          'Ship verifiable, maintainable software with clear boundaries.',
          'Automate repetitive infrastructure checks before scaling.',
        ];

  const filteredSkills = useMemo(() => {
    if (skillFilter === 'All') return skills;
    if (skillFilter === 'Tools') {
      return skills.filter((s) => s.category.toLowerCase().includes('tool'));
    }
    return skills.filter((s) => s.category === skillFilter);
  }, [skills, skillFilter]);

  const featuredProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    return (featured.length > 0 ? featured : projects).slice(0, 4);
  }, [projects]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedSkill(null);
        setSelectedCert(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const sectionRevealProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.12 },
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
      };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      soundEngine.playSelect();
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email: senderEmail, subject, message }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; delivery?: string };
      if (!res.ok || !json.ok) {
        setFormError(json.error || 'Unable to send message. Please use direct email.');
      } else {
        soundEngine.playSelect();
        setFormSuccess(
          json.delivery === 'resend'
            ? `Your message has been delivered to ${fullName}.`
            : `Your message passed validation and has been recorded for ${contactEmail}.`,
        );
        setName('');
        setSenderEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setFormError('Network error while sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* CHAPTER 2: ABOUT ME */}
      <motion.section
        id="about"
        {...sectionRevealProps}
        className="min-h-[82vh] flex items-center py-20 sm:py-24 border-t border-[#E4E8E0] dark:border-[#1A261F]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#477D23] dark:text-[#00FF41]">
                02 · About Me
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111612] dark:text-[#E5E7EB]">
                Engineering Mindset &amp; Background
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-[#477D23] dark:text-[#00FF41] hover:underline underline-offset-4 min-h-[40px]"
              >
                <span>Full Biography</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/terminal"
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] text-xs font-mono text-[#111612] dark:text-[#E5E7EB] hover:border-[#477D23] dark:hover:border-[#00FF41] transition-colors"
              >
                <Terminal className="w-3.5 h-3.5 text-[#477D23] dark:text-[#00FF41]" />
                <span>Open CLI</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 sm:p-8 space-y-5">
              <p className="text-base sm:text-lg font-medium text-[#111612] dark:text-[#E5E7EB] leading-relaxed">
                {bio}
              </p>
              <p className="text-sm sm:text-base text-[#525C52] dark:text-[#9CA3AF] leading-relaxed">
                {aboutText}
              </p>
              <div className="pt-4 border-t border-[#E4E8E0] dark:border-[#1A261F] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[#477D23] dark:text-[#6BFF91] mb-2">
                    Focus Areas
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#525C52] dark:text-[#9CA3AF]">
                    {interests.slice(0, 4).map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[#477D23] dark:text-[#6BFF91] mb-2">
                    Active Goals
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#525C52] dark:text-[#9CA3AF]">
                    {learningGoals.slice(0, 4).map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="font-mono text-xs text-[#477D23] dark:text-[#00FF41]">
                  root@aditya:~$ cat philosophy.txt
                </p>
                <ul className="space-y-3 text-sm text-[#525C52] dark:text-[#9CA3AF] leading-relaxed">
                  {philosophy.slice(0, 4).map((principle) => (
                    <li
                      key={principle}
                      className="p-3 rounded-lg bg-[#F7F8F5] dark:bg-[#050907] border border-[#E4E8E0] dark:border-[#1A261F] text-[#111612] dark:text-[#E5E7EB]"
                    >
                      {principle}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E4E8E0] dark:border-[#1A261F] flex items-center justify-between text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">
                <span>Base: {contactLocation}</span>
                <span>GitHub: @{githubUsername}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* CHAPTER 3: SKILLS & TECHNOLOGIES */}
      <motion.section
        id="skills"
        {...sectionRevealProps}
        className="min-h-[82vh] flex items-center py-20 sm:py-24 border-t border-[#E4E8E0] dark:border-[#1A261F]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#477D23] dark:text-[#00FF41]">
                03 · Skills &amp; Technologies
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111612] dark:text-[#E5E7EB]">
                Engineering Stack
              </h2>
            </div>
            <Link
              to="/skills"
              className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-[#477D23] dark:text-[#00FF41] hover:underline underline-offset-4 min-h-[40px]"
            >
              <span>Inspect Complete Stack ({skills.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Skill categories">
            {SKILL_FILTERS.map((cat) => {
              const active = skillFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSkillFilter(cat)}
                  className={`px-3.5 min-h-[40px] rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#477D23] dark:border-[#00FF41] bg-[#477D23] dark:bg-[#00FF41] text-white dark:text-[#050907]'
                      : 'border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] text-[#525C52] dark:text-[#9CA3AF] hover:text-[#111612] dark:hover:text-[#E5E7EB]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {loading && skills.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div
                  key={n}
                  className="h-24 rounded-xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {filteredSkills.slice(0, 16).map((skill) => (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setSelectedSkill(skill)}
                  className="text-left rounded-xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-4 hover:border-[#477D23] dark:hover:border-[#00FF41] transition-colors cursor-pointer space-y-2 min-h-[88px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold text-[#111612] dark:text-[#E5E7EB] truncate">
                      {skill.name}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#477D23] dark:text-[#6BFF91] shrink-0">
                      {skill.proficiency_level}%
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#525C52] dark:text-[#9CA3AF] truncate">
                    {skill.category} · {skill.learning_status}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* CHAPTER 4: FEATURED PROJECTS */}
      <motion.section
        id="projects"
        {...sectionRevealProps}
        className="min-h-[85vh] flex items-center py-20 sm:py-24 border-t border-[#E4E8E0] dark:border-[#1A261F]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#477D23] dark:text-[#00FF41]">
                04 · Featured Projects
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111612] dark:text-[#E5E7EB]">
                Production &amp; Systems Work
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/mini-projects"
                className="inline-flex items-center gap-1.5 text-sm font-mono text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] min-h-[40px]"
              >
                <span>Mini Lab</span>
              </Link>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-[#477D23] dark:text-[#00FF41] hover:underline underline-offset-4 min-h-[40px]"
              >
                <span>3D Project Galaxy</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {loading && featuredProjects.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-72 rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] animate-pulse"
                />
              ))}
            </div>
          ) : featuredProjects.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-8 text-center text-sm text-[#525C52] dark:text-[#9CA3AF]">
              No published projects available right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredProjects.map((project) => (
                <article
                  key={project.slug}
                  className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 hover:border-[#477D23] dark:hover:border-[#00FF41] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="mb-4 aspect-[16/9] rounded-xl overflow-hidden border border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5] dark:bg-[#050907]">
                      {project.screenshotUrl ? (
                        <img
                          src={project.screenshotUrl}
                          alt={`${project.title} preview`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col justify-between p-4 font-mono text-xs text-[#6BFF91] bg-[#050907]">
                          <div className="flex items-center justify-between text-[#9CA3AF]">
                            <span>project://{project.slug}</span>
                            <span>{project.year}</span>
                          </div>
                          <div className="space-y-1">
                            <div className="text-[#00FF41] font-semibold text-sm">{project.title}</div>
                            <div className="text-[#9CA3AF] truncate">{project.tagline}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">
                      <span>
                        {project.category} · {project.year}
                      </span>
                      <span className="text-[#477D23] dark:text-[#6BFF91] font-semibold">
                        {project.status}
                      </span>
                    </div>

                    <Link to={`/projects/${project.slug}`} className="group block mt-2">
                      <h3 className="font-display text-xl font-bold text-[#111612] dark:text-[#E5E7EB] group-hover:text-[#477D23] dark:group-hover:text-[#00FF41] transition-colors">
                        {project.title}
                      </h3>
                    </Link>
                    <p className="mt-1 text-xs sm:text-sm font-medium text-[#525C52] dark:text-[#9CA3AF]">
                      {project.tagline}
                    </p>
                    <p className="mt-2 text-sm text-[#525C52] dark:text-[#9CA3AF] leading-relaxed line-clamp-2">
                      {project.description}
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">
                      {project.techStack.slice(0, 5).map((tech, idx) => (
                        <span key={tech}>
                          {idx > 0 ? '· ' : ''}
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E4E8E0] dark:border-[#1A261F] flex flex-wrap items-center gap-3">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg text-xs font-mono font-semibold bg-[#477D23] dark:bg-[#00FF41] text-white dark:text-[#050907] hover:opacity-90 transition-opacity"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Live Demo</span>
                      </a>
                    )}

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg text-xs font-mono font-medium border border-[#E4E8E0] dark:border-[#1A261F] text-[#111612] dark:text-[#E5E7EB] hover:border-[#477D23] dark:hover:border-[#00FF41] transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>Code</span>
                      </a>
                    )}

                    <Link
                      to={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#477D23] dark:text-[#00FF41] hover:underline underline-offset-4 ml-auto min-h-[40px]"
                    >
                      <span>Architecture</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* CHAPTER 5: EDUCATION & EXPERIENCE */}
      <motion.section
        id="experience"
        {...sectionRevealProps}
        className="min-h-[82vh] flex items-center py-20 sm:py-24 border-t border-[#E4E8E0] dark:border-[#1A261F]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#477D23] dark:text-[#00FF41]">
                05 · Education &amp; Experience
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111612] dark:text-[#E5E7EB]">
                Academic Foundation &amp; Hands-On Roles
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/resume"
                className="inline-flex items-center gap-1.5 text-sm font-mono text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] min-h-[40px]"
              >
                <span>Resume &amp; Files</span>
              </Link>
              <Link
                to="/education"
                className="inline-flex items-center gap-1.5 text-sm font-mono text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] min-h-[40px]"
              >
                <span>Education Details</span>
              </Link>
              <Link
                to="/experience"
                className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-[#477D23] dark:text-[#00FF41] hover:underline underline-offset-4 min-h-[40px]"
              >
                <span>Experience Timeline</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Education Column */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#477D23] dark:text-[#6BFF91]">
                <GraduationCap className="w-4 h-4" />
                <span>Education</span>
              </div>
              {education.length === 0 ? (
                <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 text-sm text-[#525C52] dark:text-[#9CA3AF]">
                  Education entries are managed in the portfolio database.
                </div>
              ) : (
                education.map((edu) => (
                  <article
                    key={edu.id}
                    className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">
                      <span>{edu.period_label || `${edu.start_date} - ${edu.end_date}`}</span>
                      <span className="text-[#477D23] dark:text-[#6BFF91]">
                        {edu.currently_studying ? 'In Progress' : edu.status_label}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#111612] dark:text-[#E5E7EB]">
                      {edu.degree}
                    </h3>
                    <p className="text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">
                      {edu.institution}
                      {edu.university ? ` · ${edu.university}` : ''}
                      {edu.location ? ` · ${edu.location}` : ''}
                    </p>
                    {edu.description && (
                      <p className="text-sm text-[#525C52] dark:text-[#9CA3AF] leading-relaxed">
                        {edu.description}
                      </p>
                    )}
                  </article>
                ))
              )}
            </div>

            {/* Experience Column */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#477D23] dark:text-[#6BFF91]">
                <FolderGit2 className="w-4 h-4" />
                <span>Experience &amp; Engineering Activities</span>
              </div>
              {experience.length === 0 ? (
                <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 text-sm text-[#525C52] dark:text-[#9CA3AF]">
                  Experience entries are managed in the portfolio database.
                </div>
              ) : (
                experience.map((exp) => (
                  <article
                    key={exp.id}
                    className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">
                      <span>{exp.period_label || `${exp.start_date} - ${exp.end_date}`}</span>
                      <span className="text-[#477D23] dark:text-[#6BFF91]">{exp.employment_type}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#111612] dark:text-[#E5E7EB]">
                      {exp.position}
                    </h3>
                    <p className="text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">
                      {exp.company}
                      {exp.location ? ` · ${exp.location}` : ''}
                    </p>
                    {exp.description && (
                      <p className="text-sm text-[#525C52] dark:text-[#9CA3AF] leading-relaxed">
                        {exp.description}
                      </p>
                    )}
                    {exp.highlights && exp.highlights.length > 0 && (
                      <ul className="pt-1 space-y-1 text-xs text-[#525C52] dark:text-[#9CA3AF]">
                        {exp.highlights.slice(0, 3).map((item) => (
                          <li key={item}>· {item}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* CHAPTER 6: CERTIFICATES & ACHIEVEMENTS */}
      <motion.section
        id="certificates"
        {...sectionRevealProps}
        className="min-h-[80vh] flex items-center py-20 sm:py-24 border-t border-[#E4E8E0] dark:border-[#1A261F]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#477D23] dark:text-[#00FF41]">
                06 · Certificates &amp; Achievements
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111612] dark:text-[#E5E7EB]">
                Verified Credentials
              </h2>
            </div>
            <Link
              to="/certificates"
              className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-[#477D23] dark:text-[#00FF41] hover:underline underline-offset-4 min-h-[40px]"
            >
              <span>Open Certificate Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {certificates.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-8 text-center text-sm text-[#525C52] dark:text-[#9CA3AF]">
              Published certificates will appear here when added via the portfolio CMS.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {certificates.slice(0, 6).map((cert) => (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => {
                    setCertZoom(1);
                    setSelectedCert(cert);
                  }}
                  className="group text-left rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-4 hover:border-[#477D23] dark:hover:border-[#00FF41] transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] rounded-xl bg-[#F7F8F5] dark:bg-[#050907] border border-[#E4E8E0] dark:border-[#1A261F] overflow-hidden relative flex items-center justify-center">
                    {cert.asset_type === 'image' ? (
                      <img
                        src={cert.certificate_file_url}
                        alt={cert.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-4 space-y-2">
                        <Award className="w-8 h-8 mx-auto text-[#477D23] dark:text-[#00FF41]" />
                        <span className="block font-mono text-xs text-[#111612] dark:text-[#E5E7EB]">
                          PDF Certificate
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050907]/90 text-[#00FF41] font-mono text-xs border border-[#1A261F]">
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-[#111612] dark:text-[#E5E7EB] truncate">
                        {cert.title}
                      </h3>
                      {cert.credential_url && (
                        <ShieldCheck className="w-4 h-4 shrink-0 text-[#477D23] dark:text-[#00FF41]" />
                      )}
                    </div>
                    <p className="text-xs font-mono text-[#525C52] dark:text-[#9CA3AF] truncate">
                      {cert.issuer}
                      {cert.issue_date ? ` · ${cert.issue_date}` : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {achievements.length > 0 && (
            <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievements.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-5 space-y-2.5"
                >
                  {item.image_url && (
                    <div className="aspect-[16/9] rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] overflow-hidden bg-[#F7F8F5] dark:bg-[#050907]">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#477D23] dark:text-[#6BFF91]">
                    <span>{item.organization}</span>
                    <span>{item.date}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#111612] dark:text-[#E5E7EB]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#525C52] dark:text-[#9CA3AF]">{item.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* CHAPTER 7: RESEARCH & ARCHITECTURE STUDIES */}
      <motion.section
        id="research"
        {...sectionRevealProps}
        className="min-h-[75vh] flex items-center py-20 sm:py-24 border-t border-[#E4E8E0] dark:border-[#1A261F]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#477D23] dark:text-[#00FF41]">
                07 · Research &amp; Systems Focus
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111612] dark:text-[#E5E7EB]">
                Technical Exploration &amp; Architecture Notes
              </h2>
            </div>
            <a
              href={`https://github.com/${githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-[#477D23] dark:text-[#00FF41] hover:underline underline-offset-4 min-h-[40px]"
            >
              <Github className="w-4 h-4" />
              <span>GitHub Repositories</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 space-y-3">
              <Layers className="w-5 h-5 text-[#477D23] dark:text-[#00FF41]" />
              <h3 className="font-display text-lg font-bold text-[#111612] dark:text-[#E5E7EB]">
                Full-Stack Data Integrity &amp; Security
              </h3>
              <p className="text-sm text-[#525C52] dark:text-[#9CA3AF] leading-relaxed">
                Designing relational schemas in PostgreSQL with transactional row locks, session-hashed authentication, and strict remote-asset boundary validation.
              </p>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 text-xs font-mono text-[#477D23] dark:text-[#00FF41] hover:underline"
              >
                <span>Inspect System Builds</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </article>

            <article className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 space-y-3">
              <Cpu className="w-5 h-5 text-[#477D23] dark:text-[#00FF41]" />
              <h3 className="font-display text-lg font-bold text-[#111612] dark:text-[#E5E7EB]">
                Applied Computer Engineering &amp; IoT
              </h3>
              <p className="text-sm text-[#525C52] dark:text-[#9CA3AF] leading-relaxed">
                Coursework and hands-on hardware interfacing at NCIT bridging embedded microcontroller telemetry with accessible software dashboards.
              </p>
              <Link
                to="/education"
                className="inline-flex items-center gap-1 text-xs font-mono text-[#477D23] dark:text-[#00FF41] hover:underline"
              >
                <span>NCIT Coursework</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </article>

            <article className="rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 space-y-3">
              <Terminal className="w-5 h-5 text-[#477D23] dark:text-[#00FF41]" />
              <h3 className="font-display text-lg font-bold text-[#111612] dark:text-[#E5E7EB]">
                DevOps, Containers &amp; Automation
              </h3>
              <p className="text-sm text-[#525C52] dark:text-[#9CA3AF] leading-relaxed">
                Continuous practice with Linux administration, Docker image workflows, reverse proxies, and reproducible build pipelines.
              </p>
              <Link
                to="/terminal"
                className="inline-flex items-center gap-1 text-xs font-mono text-[#477D23] dark:text-[#00FF41] hover:underline"
              >
                <span>Launch Developer CLI</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </article>
          </div>
        </div>
      </motion.section>

      {/* CHAPTER 8: CONTACT */}
      <motion.section
        id="contact"
        {...sectionRevealProps}
        className="py-20 sm:py-24 border-t border-[#E4E8E0] dark:border-[#1A261F]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-10">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#477D23] dark:text-[#00FF41]">
              08 · Contact
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111612] dark:text-[#E5E7EB]">
              Start a Conversation
            </h2>
            <p className="text-sm sm:text-base text-[#525C52] dark:text-[#9CA3AF] max-w-2xl">
              Open to software engineering internships, full-stack collaboration, and technical discussions.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 space-y-5">
              <div>
                <div className="text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">Direct Email</div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-2 text-sm font-mono font-medium text-[#111612] dark:text-[#E5E7EB] hover:text-[#477D23] dark:hover:text-[#00FF41] truncate"
                  >
                    <Mail className="w-4 h-4 shrink-0 text-[#477D23] dark:text-[#00FF41]" />
                    <span className="truncate">{contactEmail}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] text-xs font-mono text-[#111612] dark:text-[#E5E7EB] hover:border-[#477D23] dark:hover:border-[#00FF41] cursor-pointer shrink-0"
                  >
                    {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {profile?.phone && (
                <div className="pt-4 border-t border-[#E4E8E0] dark:border-[#1A261F]">
                  <div className="text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">Phone</div>
                  <div className="mt-1.5 inline-flex items-center gap-2 text-sm text-[#111612] dark:text-[#E5E7EB]">
                    <Phone className="w-4 h-4 text-[#477D23] dark:text-[#00FF41]" />
                    <span>{profile.phone}</span>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#E4E8E0] dark:border-[#1A261F]">
                <div className="text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">Location</div>
                <div className="mt-1.5 inline-flex items-center gap-2 text-sm text-[#111612] dark:text-[#E5E7EB]">
                  <MapPin className="w-4 h-4 text-[#477D23] dark:text-[#00FF41]" />
                  <span>{contactLocation}</span>
                </div>
              </div>

              {socialLinks.length > 0 && (
                <div className="pt-4 border-t border-[#E4E8E0] dark:border-[#1A261F] space-y-2.5">
                  <div className="text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">Profiles</div>
                  <div className="flex flex-col gap-2 text-sm">
                    {socialLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                        rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                        className="inline-flex items-center gap-2 text-[#111612] dark:text-[#E5E7EB] hover:text-[#477D23] dark:hover:text-[#00FF41]"
                      >
                        {renderSocialIcon(link.icon)}
                        <span className="truncate">{link.platform}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="lg:col-span-7 rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="home-contact-name" className="block text-xs font-mono font-medium text-[#111612] dark:text-[#E5E7EB]">
                    Name
                  </label>
                  <input
                    id="home-contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5] dark:bg-[#050907] text-sm text-[#111612] dark:text-[#E5E7EB] focus:outline-none focus:border-[#477D23] dark:focus:border-[#00FF41]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="home-contact-email" className="block text-xs font-mono font-medium text-[#111612] dark:text-[#E5E7EB]">
                    Email
                  </label>
                  <input
                    id="home-contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5] dark:bg-[#050907] text-sm text-[#111612] dark:text-[#E5E7EB] focus:outline-none focus:border-[#477D23] dark:focus:border-[#00FF41]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="home-contact-subject" className="block text-xs font-mono font-medium text-[#111612] dark:text-[#E5E7EB]">
                  Subject
                </label>
                <input
                  id="home-contact-subject"
                  type="text"
                  required
                  minLength={2}
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship opportunity / Project collaboration"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5] dark:bg-[#050907] text-sm text-[#111612] dark:text-[#E5E7EB] focus:outline-none focus:border-[#477D23] dark:focus:border-[#00FF41]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="home-contact-message" className="block text-xs font-mono font-medium text-[#111612] dark:text-[#E5E7EB]">
                  Message
                </label>
                <textarea
                  id="home-contact-message"
                  required
                  rows={4}
                  minLength={10}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about your team, role, or project..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5] dark:bg-[#050907] text-sm text-[#111612] dark:text-[#E5E7EB] focus:outline-none focus:border-[#477D23] dark:focus:border-[#00FF41]"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-mono text-red-500">
                  {formError}
                </p>
              )}
              {formSuccess && (
                <p role="status" className="text-xs font-mono text-[#477D23] dark:text-[#00FF41]">
                  {formSuccess}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-xl text-sm font-mono font-semibold bg-[#477D23] dark:bg-[#00FF41] text-white dark:text-[#050907] hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </motion.section>

      {/* SKILL DETAIL MODAL */}
      {selectedSkill && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedSkill.name}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="max-w-lg w-full rounded-2xl border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#477D23] dark:text-[#00FF41]">
                  {selectedSkill.category} · {selectedSkill.learning_status}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#111612] dark:text-[#E5E7EB]">
                  {selectedSkill.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                aria-label="Close skill details"
                className="p-2 rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] text-[#525C52] dark:text-[#9CA3AF] hover:text-[#111612] dark:hover:text-[#E5E7EB] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {selectedSkill.description && (
              <p className="text-sm text-[#525C52] dark:text-[#9CA3AF] leading-relaxed">
                {selectedSkill.description}
              </p>
            )}
            {selectedSkill.practical_usage && (
              <div className="text-xs font-mono text-[#111612] dark:text-[#E5E7EB] p-3 rounded-lg bg-[#F7F8F5] dark:bg-[#050907] border border-[#E4E8E0] dark:border-[#1A261F]">
                Practical usage: {selectedSkill.practical_usage}
              </div>
            )}
            {selectedSkill.what_i_know && selectedSkill.what_i_know.length > 0 && (
              <ul className="space-y-1 text-xs text-[#525C52] dark:text-[#9CA3AF]">
                {selectedSkill.what_i_know.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* CERTIFICATE INSPECTOR MODAL */}
      {selectedCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedCert.title}
          className="fixed inset-0 z-50 bg-black/85 flex flex-col p-4 sm:p-6"
        >
          <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-4 text-[#E5E7EB]">
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold">{selectedCert.title}</h3>
              <p className="text-xs font-mono text-[#9CA3AF]">
                {selectedCert.issuer}
                {selectedCert.issue_date ? ` · Issued ${selectedCert.issue_date}` : ''}
                {selectedCert.credential_id ? ` · ID ${selectedCert.credential_id}` : ''}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {selectedCert.asset_type === 'image' && (
                <>
                  <button
                    type="button"
                    onClick={() => setCertZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                    aria-label="Zoom out"
                    className="p-2 rounded-lg bg-[#0B120E] border border-[#1A261F] hover:border-[#00FF41] cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-xs tabular-nums min-w-[3.2rem] text-center">
                    {Math.round(certZoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setCertZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
                    aria-label="Zoom in"
                    className="p-2 rounded-lg bg-[#0B120E] border border-[#1A261F] hover:border-[#00FF41] cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </>
              )}

              <a
                href={
                  selectedCert.asset_type === 'pdf'
                    ? `/api/public/certificates/${selectedCert.id}/view`
                    : selectedCert.certificate_file_url
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B120E] border border-[#1A261F] hover:border-[#00FF41] text-xs font-mono text-[#00FF41]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open File</span>
              </a>

              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close certificate viewer"
                className="p-2 rounded-lg bg-[#0B120E] border border-[#1A261F] hover:border-[#00FF41] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-5xl w-full mx-auto rounded-2xl border border-[#1A261F] bg-[#050907] overflow-auto flex items-center justify-center p-4">
            {selectedCert.asset_type === 'image' ? (
              <img
                src={selectedCert.certificate_file_url}
                alt={selectedCert.title}
                referrerPolicy="no-referrer"
                style={{ transform: `scale(${certZoom})`, transformOrigin: 'center center' }}
                className="max-h-full max-w-full object-contain transition-transform duration-150"
              />
            ) : (
              <iframe
                src={`/api/public/certificates/${selectedCert.id}/view`}
                title={selectedCert.title}
                className="w-full h-full min-h-[68vh] rounded-lg bg-white border border-[#1A261F]"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
