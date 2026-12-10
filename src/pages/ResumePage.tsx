import { useState } from 'react';
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';
import type { PortfolioFileRecord } from '../types/cms';

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumePage() {
  const { profile, education, projects, skills, experience, files } = usePortfolioData();
  const [downloading, setDownloading] = useState(false);
  const [viewMode, setViewMode] = useState<'pdf' | 'sheet'>('pdf');
  const [inspectFile, setInspectFile] = useState<PortfolioFileRecord | null>(null);

  const experienced = skills.filter((s) => s.learning_status === 'Experienced');
  const learning = skills.filter((s) => s.learning_status === 'Learning');
  const exploring = skills.filter((s) => s.learning_status === 'Exploring');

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
          <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
            Curriculum Vitae &amp; Files
          </p>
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
            href="/api/resume/view"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open PDF in New Tab</span>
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

      {/* View Switcher */}
      <div className="flex items-center justify-between gap-3 flex-wrap no-print">
        <div
          role="tablist"
          aria-label="Resume view format"
          className="inline-flex rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#0B0F0E] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'pdf'}
            onClick={() => setViewMode('pdf')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
              viewMode === 'pdf'
                ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                : 'text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Added Resume PDF</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'sheet'}
            onClick={() => setViewMode('sheet')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
              viewMode === 'sheet'
                ? 'bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A]'
                : 'text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Structured CV</span>
          </button>
        </div>

        <span className="font-mono text-[11px] text-[#525C52] dark:text-[#929B91]">
          {profile?.resume_url ? 'Synced from Owner Profile & Cloudinary' : 'Compiled from Portfolio Database'}
        </span>
      </div>

      {/* Embedded Uploaded Resume PDF */}
      {viewMode === 'pdf' && (
        <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] overflow-hidden no-print">
          <iframe
            src="/api/resume/view#view=FitH"
            title={`${profile?.full_name || 'Aditya Raj Shah'} Resume PDF`}
            className="w-full h-[76vh] min-h-[560px] bg-white"
          />
        </div>
      )}

      {/* Printable Structured Resume Sheet (also visible when printing) */}
      <div
        className={`rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 sm:p-10 space-y-8 ${
          viewMode === 'pdf' ? 'hidden print:block' : 'block'
        }`}
      >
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
              Experience &amp; Engineering Milestones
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

      {/* Published Shared Documents & Files */}
      {files.length > 0 && (
        <section id="shared-files" className="space-y-4 pt-2 no-print">
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
              Attached Portfolio Files
            </p>
            <h2 className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
              Documents &amp; Shared Files
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {files.map((file) => {
              const sizeStr = formatBytes(file.file_size_bytes);
              return (
                <div
                  key={file.id}
                  className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#080A0A] flex items-center justify-center shrink-0 text-[#477D23] dark:text-[#B5F36B]">
                      {file.asset_type === 'pdf' ? (
                        <FileText className="w-5 h-5" />
                      ) : (
                        <ImageIcon className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-display text-base font-bold text-[#111612] dark:text-[#F4F7F1] truncate">
                        {file.title}
                      </h3>
                      <p className="font-mono text-[11px] text-[#525C52] dark:text-[#929B91]">
                        {file.category}
                        {` · ${file.asset_type.toUpperCase()}`}
                        {sizeStr ? ` · ${sizeStr}` : ''}
                      </p>
                      {file.description && (
                        <p className="text-xs text-[#525C52] dark:text-[#929B91] leading-relaxed">
                          {file.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E4E8E0] dark:border-[#202824]">
                    <button
                      type="button"
                      onClick={() => setInspectFile(file)}
                      className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl text-xs font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    <a
                      href={`/api/public/files/${file.id}/view`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl text-xs font-semibold border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </a>

                    <a
                      href={`/api/public/files/${file.id}/view?download=1`}
                      className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl text-xs font-semibold border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] ml-auto"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Shared File Lightbox / PDF Viewer Modal */}
      {inspectFile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={inspectFile.title}
          className="fixed inset-0 z-50 bg-black/85 flex flex-col p-4 sm:p-6 no-print"
        >
          <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-4 text-[#F4F7F1]">
            <div>
              <h3 className="font-display text-lg font-bold">{inspectFile.title}</h3>
              <p className="text-xs font-mono text-[#929B91]">
                {inspectFile.category} · {inspectFile.asset_type.toUpperCase()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`/api/public/files/${inspectFile.id}/view?download=1`}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#101414] border border-[#202824] hover:border-[#B5F36B] text-xs font-mono text-[#B5F36B]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={() => setInspectFile(null)}
                aria-label="Close file viewer"
                className="p-2 rounded-lg bg-[#101414] border border-[#202824] hover:border-[#B5F36B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-5xl w-full mx-auto rounded-2xl border border-[#202824] bg-[#080A0A] overflow-auto flex items-center justify-center p-4">
            {inspectFile.asset_type === 'pdf' ? (
              <iframe
                src={`/api/public/files/${inspectFile.id}/view#view=FitH`}
                title={inspectFile.title}
                className="w-full h-full min-h-[70vh] rounded-lg bg-white"
              />
            ) : (
              <img
                src={`/api/public/files/${inspectFile.id}/view`}
                alt={inspectFile.title}
                className="max-h-full max-w-full object-contain rounded-lg"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

