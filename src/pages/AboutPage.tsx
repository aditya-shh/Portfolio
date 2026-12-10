import { Link } from 'react-router-dom';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { DigitalIdentityCard } from '../components/identity/DigitalIdentityCard';
import { ArrowRight, GraduationCap, Trophy } from 'lucide-react';

export function AboutPage() {
  const { profile, education, achievements, loading } = usePortfolioData();

  const brand = profile?.brand || '</Aditya>';
  const headline = profile?.headline || 'Full-Stack Web Developer & DevOps Learner.';
  const bio =
    profile?.bio ||
    'I build modern web applications and practical digital experiences, while continuously expanding my knowledge of DevOps, cloud infrastructure, and software engineering.';
  const aboutText =
    profile?.about_text ||
    'Based in Kathmandu, Nepal and pursuing a BE in Computer Engineering at NCIT, I focus on building practical full-stack web applications with React, TypeScript, Node.js, and PostgreSQL while steadily developing Linux, Docker, CI/CD, and cloud infrastructure skills.';
  const interests = profile?.interests ?? [];
  const learningGoals = profile?.learning_goals ?? [];
  const philosophy = profile?.philosophy ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Header + Identity Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 space-y-5">
          <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B] tracking-wide">
            About {brand}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1] text-balance">
            {headline}
          </h1>
          <p className="text-base text-[#525C52] dark:text-[#929B91] leading-relaxed">{bio}</p>
          <p className="text-base text-[#525C52] dark:text-[#929B91] leading-relaxed">
            {aboutText}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity"
            >
              <span>View Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/certificates"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
            >
              <span>Certificate Wall</span>
            </Link>
            <Link
              to="/experience"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
            >
              <span>Engineering Timeline</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <DigitalIdentityCard />
        </div>
      </div>

      {/* Education */}
      <section className="pt-8 border-t border-[#E4E8E0] dark:border-[#202824] space-y-6">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-[#477D23] dark:text-[#B5F36B]" />
          <h2 className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
            Education &amp; Academic Background
          </h2>
        </div>

        {loading && education.length === 0 ? (
          <div className="h-44 rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] animate-pulse" />
        ) : education.length === 0 ? (
          <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-8 text-sm text-[#525C52] dark:text-[#929B91]">
            No published education records yet.
          </div>
        ) : (
          <div className="space-y-4">
            {education.map((ed) => (
              <div
                key={ed.id}
                className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 sm:p-7 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                  <span>
                    {[ed.university, ed.location].filter(Boolean).join(' · ')}
                  </span>
                  <span className="text-[#477D23] dark:text-[#B5F36B] font-semibold">
                    {ed.status_label || (ed.currently_studying ? 'Currently Enrolled' : ed.period_label)}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-[#111612] dark:text-[#F4F7F1]">
                  {ed.degree}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-[#525C52] dark:text-[#929B91]">
                  {ed.institution}
                  {ed.period_label ? ` · ${ed.period_label}` : ''}
                </p>
                {ed.description && (
                  <p className="mt-2.5 text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                    {ed.description}
                  </p>
                )}
                {ed.focus_areas.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-[#E4E8E0] dark:border-[#202824]">
                    <h4 className="text-xs font-mono text-[#525C52] dark:text-[#929B91] mb-2.5">
                      Core Technical Coursework &amp; Focus Areas
                    </h4>
                    <div className="flex flex-wrap gap-2 text-xs font-mono text-[#111612] dark:text-[#F4F7F1]">
                      {ed.focus_areas.map((area) => (
                        <span
                          key={area}
                          className="px-2.5 py-1 rounded-md bg-[#F7F8F5] dark:bg-[#0B0E0D] border border-[#E4E8E0] dark:border-[#202824]"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Achievements (if published in CMS) */}
      {achievements.length > 0 && (
        <section className="pt-8 border-t border-[#E4E8E0] dark:border-[#202824] space-y-6">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#477D23] dark:text-[#B5F36B]" />
            <h2 className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
              Achievements &amp; Recognition
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {achievements.map((ach) => (
              <article
                key={ach.id}
                className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] overflow-hidden flex flex-col shadow-sm"
              >
                {ach.image_url && (
                  <div className="aspect-[16/9] bg-[#F7F8F5] dark:bg-[#080A0A] overflow-hidden border-b border-[#E4E8E0] dark:border-[#202824]">
                    <img
                      src={ach.image_url}
                      alt={ach.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    <span>{ach.organization}</span>
                    <span className="text-[#477D23] dark:text-[#B5F36B] font-semibold">{ach.date}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111612] dark:text-[#F4F7F1]">
                    {ach.title}
                  </h3>
                  <p className="text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                    {ach.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Interests, Learning Goals, Philosophy */}
      {(interests.length > 0 || learningGoals.length > 0 || philosophy.length > 0) && (
        <section className="pt-8 border-t border-[#E4E8E0] dark:border-[#202824] grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 space-y-3 shadow-sm">
            <h2 className="font-display text-base font-bold text-[#111612] dark:text-[#F4F7F1]">
              01. Engineering Interests
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
              {interests.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 space-y-3 shadow-sm">
            <h2 className="font-display text-base font-bold text-[#111612] dark:text-[#F4F7F1]">
              02. Active Learning Goals
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
              {learningGoals.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 space-y-3 shadow-sm">
            <h2 className="font-display text-base font-bold text-[#111612] dark:text-[#F4F7F1]">
              03. Technical Philosophy
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
              {philosophy.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
