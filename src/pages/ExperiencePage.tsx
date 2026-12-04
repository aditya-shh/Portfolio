import { Link } from 'react-router-dom';
import { ArrowRight, Code2, GraduationCap, Trophy } from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';

export function ExperiencePage() {
  const { experience, education, achievements } = usePortfolioData();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14">
      <div className="space-y-3">
        <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
          Engineering & Academic Background
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
          Experience & Education Timeline
        </h1>
        <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91] max-w-2xl leading-relaxed">
          An accurate record of my undergraduate Computer Engineering coursework, practical software builds, internships, and technical milestones.
        </p>
      </div>

      {/* Practical Project Engineering & Work Experience Timeline */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-[#477D23] dark:text-[#B5F36B]" />
          <h2 className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
            Experience & Engineering Milestones
          </h2>
        </div>

        {experience.length === 0 ? (
          <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 text-sm text-[#525C52] dark:text-[#929B91]">
            No published experience entries yet.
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
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    <span>
                      {[item.company, item.employment_type, item.location].filter(Boolean).join(' · ')}
                    </span>
                    <span className="text-[#477D23] dark:text-[#B5F36B] tabular-nums">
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

                  {item.highlights.length > 0 && (
                    <ul className="space-y-1.5 text-sm text-[#111612] dark:text-[#E3EAE0]">
                      {item.highlights.map((h, idx) => (
                        <li key={`${item.id}-h-${idx}`}>· {h}</li>
                      ))}
                    </ul>
                  )}

                  {item.technologies.length > 0 && (
                    <div className="pt-3 border-t border-[#E4E8E0] dark:border-[#202824] text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                      {item.technologies.join(' · ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Education */}
      <section className="pt-8 border-t border-[#E4E8E0] dark:border-[#202824] space-y-6">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-[#477D23] dark:text-[#B5F36B]" />
          <h2 className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
            Education
          </h2>
        </div>

        <div className="space-y-4">
          {education.map((ed) => {
            const periodText =
              ed.period_label ||
              [ed.start_date, ed.currently_studying ? 'Present' : ed.end_date]
                .filter(Boolean)
                .join(' – ');

            return (
              <div
                key={ed.id}
                className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                  <span>
                    {[ed.university, ed.location].filter(Boolean).join(' · ')}
                  </span>
                  <span className="text-[#477D23] dark:text-[#B5F36B]">
                    {ed.status_label || periodText}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#111612] dark:text-[#F4F7F1]">
                  {ed.degree}
                </h3>
                <p className="text-sm text-[#525C52] dark:text-[#929B91]">{ed.institution}</p>
                {ed.description && (
                  <p className="text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                    {ed.description}
                  </p>
                )}
                {ed.focus_areas.length > 0 && (
                  <div className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    Focus Areas: {ed.focus_areas.join(' · ')}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements */}
      {achievements.length > 0 && (
        <section className="pt-8 border-t border-[#E4E8E0] dark:border-[#202824] space-y-6">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#477D23] dark:text-[#B5F36B]" />
            <h2 className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
              Achievements & Recognition
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {achievements.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                  <span>{item.organization}</span>
                  <span className="text-[#477D23] dark:text-[#B5F36B]">{item.date}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#111612] dark:text-[#F4F7F1]">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                    {item.description}
                  </p>
                )}
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-48 object-cover rounded-xl border border-[#E4E8E0] dark:border-[#202824]"
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-4">
        <Link
          to="/resume"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]"
        >
          <span>View Full Resume</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/certificates"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
        >
          <span>Certificate Wall</span>
        </Link>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
        >
          <span>Inspect Project Case Studies</span>
        </Link>
      </div>
    </div>
  );
}

