import { useEffect, useMemo, useState } from 'react';
import { Award, ExternalLink, Maximize2, ShieldCheck, X, ZoomIn, ZoomOut } from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';

interface DisplayCertificate {
  id: string;
  title: string;
  issuer: string;
  issueDate?: string;
  expiryDate?: string;
  credentialId?: string;
  verificationUrl?: string | null;
  assetUrl: string;
  assetType: 'image' | 'pdf';
  description?: string;
}

export function CertificatesPage() {
  const { certificates, loading } = usePortfolioData();
  const [selected, setSelected] = useState<DisplayCertificate | null>(null);
  const [zoom, setZoom] = useState(1);

  const allCertificates = useMemo<DisplayCertificate[]>(
    () =>
      certificates.map((cert) => ({
        id: String(cert.id),
        title: cert.title,
        issuer: cert.issuer,
        issueDate: cert.issue_date,
        expiryDate: cert.expiry_date,
        credentialId: cert.credential_id,
        verificationUrl: cert.credential_url,
        assetUrl: cert.certificate_file_url,
        assetType: cert.asset_type,
        description: cert.description,
      })),
    [certificates],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <div className="space-y-2">
        <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
          Credentials & Documentation
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
          Certificate Wall
        </h1>
        <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91] max-w-2xl">
          Verified certificates displayed in framed gallery mounts. Select any frame to inspect or zoom into the original document.
        </p>
      </div>

      {/* Gallery Wall */}
      <div className="rounded-3xl border border-[#E4E8E0] dark:border-[#202824] bg-[#ECEFE8] dark:bg-[#0B0E0D] p-6 sm:p-10 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(181, 243, 107, 0.08) 0%, transparent 70%)',
          }}
        />

        {loading && allCertificates.length === 0 ? (
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="rounded-xl border border-[#D4DDD0] dark:border-[#232B26] bg-white dark:bg-[#121714] p-4 animate-pulse"
              >
                <div className="aspect-[4/3] rounded-lg bg-[#E4E8E0] dark:bg-[#18201B]" />
                <div className="mt-3 h-4 w-2/3 rounded bg-[#E4E8E0] dark:bg-[#18201B]" />
              </div>
            ))}
          </div>
        ) : allCertificates.length === 0 ? (
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="rounded-xl border border-[#D4DDD0] dark:border-[#232B26] bg-white dark:bg-[#121714] p-4 shadow-md"
              >
                <div className="aspect-[4/3] rounded-lg border border-dashed border-[#CBD4C7] dark:border-[#2A332D] bg-[#F7F8F5] dark:bg-[#080A0A] flex flex-col items-center justify-center p-6 text-center space-y-2">
                  <Award className="w-7 h-7 text-[#525C52] dark:text-[#929B91]" />
                  <p className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                    Certificate Frame 0{slot}
                  </p>
                  <p className="text-[11px] text-[#525C52] dark:text-[#929B91] max-w-xs">
                    Published certificates uploaded from the Owner Dashboard appear in this gallery.
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {allCertificates.map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => {
                  setZoom(1);
                  setSelected(cert);
                }}
                className="group text-left rounded-xl border-2 border-[#D5DDD0] dark:border-[#28312B] bg-white dark:bg-[#141916] p-4 shadow-lg hover:-translate-y-1 hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-all duration-200 cursor-pointer"
              >
                <div className="aspect-[4/3] rounded-lg bg-[#F7F8F5] dark:bg-[#080A0A] border border-[#E4E8E0] dark:border-[#202824] overflow-hidden relative flex items-center justify-center">
                  {cert.assetType === 'image' ? (
                    <img
                      src={cert.assetUrl}
                      alt={cert.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 space-y-2">
                      <Award className="w-8 h-8 mx-auto text-[#477D23] dark:text-[#B5F36B]" />
                      <div className="font-mono text-xs text-[#111612] dark:text-[#F4F7F1]">
                        PDF Certificate Document
                      </div>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080A0A]/90 text-[#F4F7F1] text-xs font-medium border border-[#202824]">
                      <Maximize2 className="w-3.5 h-3.5 text-[#B5F36B]" />
                      <span>Inspect Certificate</span>
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E4E8E0] dark:border-[#202824] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-semibold text-[#111612] dark:text-[#F4F7F1] truncate">
                      {cert.title}
                    </h2>
                    {cert.verificationUrl && (
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#477D23] dark:text-[#B5F36B]" />
                    )}
                  </div>
                  <p className="text-xs text-[#525C52] dark:text-[#929B91] truncate">
                    {cert.issuer}
                    {cert.issueDate ? ` · ${cert.issueDate}` : ''}
                  </p>
                  {cert.credentialId && (
                    <p className="text-[11px] font-mono text-[#525C52] dark:text-[#929B91] truncate">
                      ID: {cert.credentialId}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Certificate Viewer Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          className="fixed inset-0 z-50 bg-black/85 flex flex-col p-4 sm:p-6"
        >
          <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-4 text-[#F4F7F1]">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold">{selected.title}</h2>
              <p className="text-xs font-mono text-[#929B91]">
                {selected.issuer}
                {selected.issueDate ? ` · Issued ${selected.issueDate}` : ''}
                {selected.expiryDate ? ` · Expires ${selected.expiryDate}` : ''}
                {selected.credentialId ? ` · ID ${selected.credentialId}` : ''}
              </p>
              {selected.description && (
                <p className="mt-1 text-xs text-[#D0D7CE] max-w-2xl">{selected.description}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {selected.assetType === 'image' && (
                <>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                    aria-label="Zoom out"
                    className="p-2 rounded-lg bg-[#101414] border border-[#202824] hover:border-[#B5F36B] cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-xs tabular-nums min-w-[3.2rem] text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
                    aria-label="Zoom in"
                    className="p-2 rounded-lg bg-[#101414] border border-[#202824] hover:border-[#B5F36B] cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </>
              )}

              {selected.assetType === 'pdf' ? (
                <a
                  href={`/api/public/certificates/${selected.id}/view`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open PDF in New Tab</span>
                </a>
              ) : (
                <a
                  href={selected.assetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#101414] border border-[#202824] hover:border-[#B5F36B] text-xs font-medium"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Image in New Tab</span>
                </a>
              )}

              {selected.verificationUrl && (
                <a
                  href={selected.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#101414] border border-[#202824] text-xs font-medium text-[#B5F36B] hover:border-[#B5F36B]"
                >
                  <span>Verify Credential</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close certificate viewer"
                className="p-2 rounded-lg bg-[#101414] border border-[#202824] hover:border-[#B5F36B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-5xl w-full mx-auto rounded-2xl border border-[#202824] bg-[#080A0A] overflow-auto flex items-center justify-center p-4">
            {selected.assetType === 'image' ? (
              <img
                src={selected.assetUrl}
                alt={selected.title}
                referrerPolicy="no-referrer"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                className="max-h-full max-w-full object-contain transition-transform duration-150"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                <iframe
                  src={`/api/public/certificates/${selected.id}/view`}
                  title={selected.title}
                  className="w-full h-full min-h-[68vh] rounded-lg bg-white border border-[#202824]"
                />
                <a
                  href={`/api/public/certificates/${selected.id}/view`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] text-xs font-semibold shadow-md"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open PDF in New Browser Tab</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

