import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  GraduationCap,
  Trophy,
} from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';

export function ExperiencePage() {
  const { experience, achievements } = usePortfolioData();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <div className="space-y-2">
        <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B] tracking-wide">
          Industry &amp; Community Milestones
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
          Experience &amp; Activities
        </h1>
        <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91] max-w-2xl leading-relaxed">
          Professional development, engineering work, hackathons, open-source initiatives, volunteering, and technical leadership.
        </p>
      </div>

      {/* Professional Experience & Work */}
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#477D23] dark:text-[#B5F36B]" />
            <h2 className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
              Work &amp; Engineering Experience
            </h2>
          </div>
          <Link
            to="/education"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#477D23] dark:text-[#B5F36B] hover:underline"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>View Academic Timeline</span>
          </Link>
        </div>

        {experience.length === 0 ? (
          <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 text-sm text-[#525C52] dark:text-[#929B91]">
            No published experience records found.
          </div>
        ) : (
          <div className="space-y-5">
            {experience.map((item) => {
              const periodDisplay =
                item.period_label ||
                [item.start_date, item.currently_working ? 'Present' : item.end_date]
                  .filter(Boolean)
                  .join(' – ');

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 sm:p-7 space-y-4 shadow-sm hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E4E8E0] dark:border-[#202824] pb-3 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    <span className="font-semibold text-[#111612] dark:text-[#F4F7F1]">
                      {[item.company, item.employment_type, item.location].filter(Boolean).join(' · ')}
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-[#477D23]/10 dark:bg-[#B5F36B]/10 text-[#477D23] dark:text-[#B5F36B] font-semibold tabular-nums self-start sm:self-auto">
                      {periodDisplay}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold text-[#111612] dark:text-[#F4F7F1]">
                      {item.position}
                    </h3>
                    <p className="mt-2 text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {item.highlights && item.highlights.length > 0 && (
                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#111612] dark:text-[#E3EAE0]">
                      {item.highlights.map((h, idx) => (
                        <li key={`${item.id}-h-${idx}`} className="flex items-start gap-2">
                          <span className="text-[#477D23] dark:text-[#B5F36B] select-none font-bold">›</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {item.technologies && item.technologies.length > 0 && (
                    <div className="pt-3 border-t border-[#E4E8E0] dark:border-[#202824] flex flex-wrap gap-1.5">
                      {item.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded-md border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#0B0E0D] text-[11px] font-mono text-[#111612] dark:text-[#F4F7F1]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Hackathons, Competitions & Affiliations */}
      {achievements.length > 0 && (
        <section className="pt-8 border-t border-[#E4E8E0] dark:border-[#202824] space-y-6">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#477D23] dark:text-[#B5F36B]" />
            <h2 className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
              Hackathons, Competitions &amp; Leadership
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {achievements.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] overflow-hidden flex flex-col shadow-sm hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
              >
                {item.image_url && (
                  <div className="aspect-[16/9] bg-[#F7F8F5] dark:bg-[#080A0A] overflow-hidden border-b border-[#E4E8E0] dark:border-[#202824]">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    <span>{item.organization}</span>
                    <span className="text-[#477D23] dark:text-[#B5F36B] font-semibold">{item.date}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111612] dark:text-[#F4F7F1]">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Quick Footnote Actions */}
      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E4E8E0] dark:border-[#202824]">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity"
        >
          <span>Explore Projects</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/education"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
        >
          <span>Academic Timeline</span>
        </Link>
        <Link
          to="/certificates"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
        >
          <span>Certificate Wall</span>
        </Link>
      </div>
    </div>
  );
}
