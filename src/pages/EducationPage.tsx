import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, GraduationCap, MapPin } from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';

export function EducationPage() {
  const { education, loading } = usePortfolioData();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <div className="space-y-2">
        <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B] tracking-wide">
          Academic Timeline
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
          Education &amp; Qualifications
        </h1>
        <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91] max-w-2xl leading-relaxed">
          Undergraduate Computer Engineering academic records, curriculum focus, systems coursework, and institutional milestones.
        </p>
      </div>

      {loading && education.length === 0 ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-48 rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] animate-pulse"
            />
          ))}
        </div>
      ) : education.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-8 text-center text-sm text-[#525C52] dark:text-[#929B91]">
          No published education records found.
        </div>
      ) : (
        <div className="space-y-6">
          {education.map((ed) => {
            const periodText =
              ed.period_label ||
              [ed.start_date, ed.currently_studying ? 'Present' : ed.end_date]
                .filter(Boolean)
                .join(' – ');

            return (
              <article
                key={ed.id}
                className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 sm:p-8 space-y-5 shadow-sm hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E4E8E0] dark:border-[#202824] pb-4">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-[#477D23]/10 dark:bg-[#B5F36B]/10 text-[#477D23] dark:text-[#B5F36B]">
                      <GraduationCap className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
                        {ed.degree}
                      </h2>
                      <p className="text-xs sm:text-sm font-medium text-[#525C52] dark:text-[#929B91]">
                        {ed.institution} {ed.university ? `· ${ed.university}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    {ed.location && (
                      <span className="inline-flex items-center gap-1 text-[#525C52] dark:text-[#929B91]">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{ed.location}</span>
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-md bg-[#477D23]/10 dark:bg-[#B5F36B]/10 text-[#477D23] dark:text-[#B5F36B] font-semibold">
                      {ed.status_label || periodText}
                    </span>
                  </div>
                </div>

                {ed.description && (
                  <p className="text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                    {ed.description}
                  </p>
                )}

                {ed.focus_areas && ed.focus_areas.length > 0 && (
                  <div className="pt-2">
                    <h3 className="text-xs font-mono text-[#525C52] dark:text-[#929B91] mb-2.5 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#477D23] dark:text-[#B5F36B]" />
                      <span>Key Coursework &amp; Subject Focus</span>
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {ed.focus_areas.map((area) => (
                        <span
                          key={area}
                          className="px-3 py-1.5 rounded-lg border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#0B0E0D] text-xs font-mono text-[#111612] dark:text-[#F4F7F1]"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E4E8E0] dark:border-[#202824]">
        <Link
          to="/experience"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity"
        >
          <span>Experience &amp; Activities</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/certificates"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
        >
          <span>Certificate Wall</span>
        </Link>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
        >
          <span>Project Showcase</span>
        </Link>
      </div>
    </div>
  );
}
