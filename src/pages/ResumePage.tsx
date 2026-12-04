import { useState } from 'react';
import { Download, ExternalLink, Loader2, Printer } from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';

export function ResumePage() {
  const { profile, education, projects, skills, experience } = usePortfolioData();
  const [downloading, setDownloading] = useState(false);

  const experienced = skills.filter((s) => s.learning_status === 'Experienced');
  const learning = skills.filter((s) => s.learning_status === 'Learning');
  const exploring = skills.filter((s) => s.learning_status === 'Exploring');

  const resumePdfUrl =
    profile?.resume_url && profile.resume_url.trim() ? profile.resume_url.trim() : '/resume.pdf';

  const handleDownloadPdf = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setDownloading(true);
    try {
      const res = await fetch('/api/resume/download');
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'Aditya-Raj-Shah-Resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.location.href = '/api/resume/download';
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">Curriculum Vitae</p>
          <h1 className="font-display text-3xl font-bold text-[#111612] dark:text-[#F4F7F1]">
            Resume
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/api/resume/download"
            download="Aditya-Raj-Shah-Resume.pdf"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 shadow-sm cursor-pointer transition-all"
          >
            {downloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{downloading ? 'Downloading...' : 'Download Resume (PDF)'}</span>
          </a>

          <a
            href={resumePdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open PDF in Tab</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Sheet</span>
          </button>
        </div>
      </div>

      {/* Printable Resume Sheet */}
      <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 sm:p-10 space-y-8">
        <header className="pb-6 border-b border-[#E4E8E0] dark:border-[#202824] space-y-2">
          <h2 className="font-display text-3xl font-bold text-[#111612] dark:text-[#F4F7F1]">
            {profile?.full_name || 'Aditya Raj Shah'}
          </h2>
          <p className="text-base font-medium text-[#477D23] dark:text-[#B5F36B]">
            {[profile?.role, profile?.subtitle].filter(Boolean).join(' · ') ||
              'Full-Stack Web Developer · DevOps & Cloud Engineering Learner'}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#525C52] dark:text-[#929B91]">
            {profile?.location && <span>{profile.location}</span>}
            {profile?.email && (
              <>
                <span>·</span>
                <span>{profile.email}</span>
              </>
            )}
            {profile?.github_username && (
              <>
                <span>·</span>
                <span>github.com/{profile.github_username}</span>
              </>
            )}
            {profile?.website && (
              <>
                <span>·</span>
                <span>{profile.website}</span>
              </>
            )}
          </div>
        </header>

        {(profile?.hero_intro || profile?.bio) && (
          <section className="space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#477D23] dark:text-[#B5F36B]">
              Summary
            </h3>
            <p className="text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
              {profile.hero_intro || profile.bio}
            </p>
          </section>
        )}

        {education.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#477D23] dark:text-[#B5F36B]">
              Education
            </h3>
            {education.map((ed) => (
              <div key={ed.id} className="space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="font-semibold text-sm text-[#111612] dark:text-[#F4F7F1]">
                    {ed.degree}
                  </div>
                  <div className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    {ed.status_label || ed.period_label}
                  </div>
                </div>
                <div className="text-xs text-[#525C52] dark:text-[#929B91]">
                  {ed.institution} {ed.university ? `(${ed.university})` : ''} · {ed.location}
                </div>
              </div>
            ))}
          </section>
        )}

        {experience.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#477D23] dark:text-[#B5F36B]">
              Experience & Engineering Milestones
            </h3>
            <div className="space-y-4">
              {experience.map((exp) => (
                <div key={exp.id} className="space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="font-semibold text-sm text-[#111612] dark:text-[#F4F7F1]">
                      {exp.position} — {exp.company}
                    </div>
                    <div className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                      {exp.period_label ||
                        [exp.start_date, exp.currently_working ? 'Present' : exp.end_date]
                          .filter(Boolean)
                          .join(' – ')}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#477D23] dark:text-[#B5F36B]">
              Selected Engineering Projects
            </h3>
            <div className="space-y-4">
              {projects.map((p) => (
                <div key={p.slug} className="space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="font-semibold text-sm text-[#111612] dark:text-[#F4F7F1]">
                      {p.title} — {p.tagline}
                    </div>
                    <div className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                      {p.status} · {p.year}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#525C52] dark:text-[#929B91] leading-relaxed">
                    {p.description}
                  </p>
                  <div className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    Stack: {p.techStack.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {skills.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#477D23] dark:text-[#B5F36B]">
              Technical Skills
            </h3>
            <div className="space-y-2 text-xs sm:text-sm">
              {experienced.length > 0 && (
                <div>
                  <span className="font-semibold text-[#111612] dark:text-[#F4F7F1]">
                    Experienced:{' '}
                  </span>
                  <span className="text-[#525C52] dark:text-[#929B91]">
                    {experienced.map((s) => s.name).join(' · ')}
                  </span>
                </div>
              )}
              {learning.length > 0 && (
                <div>
                  <span className="font-semibold text-[#111612] dark:text-[#F4F7F1]">
                    Currently Learning:{' '}
                  </span>
                  <span className="text-[#525C52] dark:text-[#929B91]">
                    {learning.map((s) => s.name).join(' · ')}
                  </span>
                </div>
              )}
              {exploring.length > 0 && (
                <div>
                  <span className="font-semibold text-[#111612] dark:text-[#F4F7F1]">
                    Exploring:{' '}
                  </span>
                  <span className="text-[#525C52] dark:text-[#929B91]">
                    {exploring.map((s) => s.name).join(' · ')}
                  </span>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

