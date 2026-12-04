import React, { useRef, useState } from 'react';
import { ExternalLink, Maximize2, ShieldCheck, Sparkles, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useAppContext } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';

export function HeroPortrait25D() {
  const frameRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useAppContext();
  const { profile } = usePortfolioData();
  const [photoFailed, setPhotoFailed] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);

  const name = profile?.full_name || 'Aditya Raj Shah';
  const brand = profile?.brand || '</Aditya>';
  const signature = profile?.signature || '</AS>';
  const role = profile?.role || 'Full-Stack Web Developer';
  const location = profile?.location || 'Kathmandu, Nepal';
  const educationShort = profile?.education_short || 'BE Computer Engineering · NCIT';
  const learningFocus = profile?.learning_focus || 'DevOps Learner';

  // Primary source is PostgreSQL database / Cloudinary upload, backed by local high-res file
  const candidatePhotoSrc =
    profile?.profile_image_url || '/images/profile/aditya.png' || '/images/profile/aditya.jpg';
  const activePhotoSrc = !photoFailed ? candidatePhotoSrc : '/images/profile/aditya.png';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 6,
      ry: nx * 8,
      px: nx * 14,
      py: ny * 14,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, px: 0, py: 0 });
  };

  const handleImageError = () => {
    if (activePhotoSrc !== '/images/profile/aditya.png') {
      const img = document.getElementById('hero-portrait-img') as HTMLImageElement;
      if (img) img.src = '/images/profile/aditya.png';
    } else {
      setPhotoFailed(true);
    }
  };

  return (
    <>
      <div
        ref={frameRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: '1400px' }}
        className="relative w-full min-h-[440px] sm:min-h-[500px] lg:h-full lg:min-h-[540px] rounded-3xl border border-[#E4E8E0] dark:border-[#202824] bg-[#EFF2EB] dark:bg-[#0C100E] overflow-hidden flex items-center justify-center p-3 sm:p-6 lg:p-8"
      >
        {/* Subtle Cybernetic Grid Pattern */}
        <div
          aria-hidden="true"
          style={{
            transform: prefersReducedMotion
              ? undefined
              : `translate3d(${-tilt.px * 0.4}px, ${-tilt.py * 0.4}px, 0)`,
            transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="absolute inset-0 bg-cyber-grid opacity-85 pointer-events-none"
        />

        {/* Ambient Radial Halo */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(0, 255, 102, 0.14) 0%, transparent 68%)',
          }}
        />

        {/* 2.5D Interactive Wide-Resolution Card matching exact 4:3 (1448:1086) aspect ratio */}
        <div
          style={{
            transform: prefersReducedMotion
              ? undefined
              : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(${tilt.px * 0.4}px, ${tilt.py * 0.4}px, 0)`,
            transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="relative z-10 w-full max-w-[560px] sm:max-w-[600px] lg:max-w-[620px] xl:max-w-[650px] aspect-[4/3] rounded-3xl border-2 border-[#D5DDD0] dark:border-[#232F27] bg-white dark:bg-[#101414] overflow-hidden shadow-2xl group transition-shadow duration-300 hover:shadow-[0_0_42px_rgba(0,255,102,0.22)]"
        >
          {activePhotoSrc ? (
            <div className="relative w-full h-full">
              <img
                id="hero-portrait-img"
                src={activePhotoSrc}
                alt={name}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={handleImageError}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-102"
                style={{
                  imageRendering: 'auto',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'translateZ(0)',
                }}
              />

              {/* Clean Top Corner Inspect Button (No text badge) */}
              <div className="absolute top-3.5 right-3.5 z-20 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoom(1);
                    setLightboxOpen(true);
                  }}
                  title="Expand Full Photo"
                  className="p-2 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[#F4F7F1] hover:text-[#00FF66] hover:border-[#00FF66]/50 transition-all shadow-lg cursor-pointer hover:scale-110"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* Deep Cinematic Gradient Overlay with Identity Details */}
              <div className="absolute inset-x-0 bottom-0 pt-20 pb-4 px-5 bg-gradient-to-t from-black/92 via-black/55 to-transparent text-white z-10 flex flex-col justify-end">
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#00FF66] mb-1">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#00FF66]" />
                    <span>VERIFIED DEVELOPER</span>
                  </span>
                  <span className="text-[#929B91]">{brand}</span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white drop-shadow-md">
                  {name}
                </h2>

                <p className="font-mono text-xs sm:text-sm text-[#00FF66] mt-0.5 font-medium">
                  {role} · {learningFocus}
                </p>

                <div className="mt-2 pt-2 border-t border-white/15 flex flex-wrap items-center justify-between text-[11px] font-mono text-[#A4B0A3]">
                  <span>{location}</span>
                  <span>{educationShort}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-between p-8 text-center bg-gradient-to-b from-white to-[#F2F5EE] dark:from-[#121815] dark:to-[#080A0A]">
              <div className="w-full flex items-center justify-between text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                <span>{brand}</span>
                <span>Software Engineer</span>
              </div>

              <div className="space-y-4 my-auto">
                <div className="w-28 h-28 mx-auto rounded-3xl border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#101414] flex items-center justify-center font-display text-4xl font-bold text-[#477D23] dark:text-[#B5F36B] shadow-inner">
                  {signature}
                </div>
                <div className="space-y-1">
                  <p className="font-display text-2xl font-bold text-[#111612] dark:text-[#F4F7F1]">
                    {name}
                  </p>
                  <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
                    {role}
                  </p>
                  <p className="text-xs text-[#525C52] dark:text-[#929B91]">
                    {educationShort}
                  </p>
                </div>
              </div>

              <div className="w-full pt-3 border-t border-[#E4E8E0] dark:border-[#202824] flex items-center justify-between text-xs font-mono text-[#525C52] dark:text-[#929B91]">
                <span>{location}</span>
                <span className="text-[#477D23] dark:text-[#B5F36B]">{learningFocus}</span>
              </div>
            </div>
          )}
        </div>

        {/* Ambient Footer Tag */}
        <div
          style={{
            transform: prefersReducedMotion
              ? undefined
              : `translate3d(${tilt.px * 0.8}px, ${tilt.py * 0.8}px, 0)`,
            transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="absolute bottom-3 left-6 right-6 z-20 flex items-center justify-between text-[11px] font-mono text-[#525C52] dark:text-[#929B91] pointer-events-none"
        >
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-[#477D23] dark:text-[#00FF66]" />
            <span>2.5D INTERACTIVE PERSPECTIVE</span>
          </span>
          <span>{educationShort}</span>
        </div>
      </div>

      {/* High-Resolution Fullscreen Lightbox Modal */}
      {lightboxOpen && activePhotoSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="High-resolution portrait view"
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col p-4 sm:p-6"
        >
          <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3 pb-3 text-white">
            <div className="space-y-0.5">
              <h3 className="font-display text-lg font-bold text-[#F4F7F1]">{name}</h3>
              <p className="font-mono text-xs text-[#00FF66]">{role}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                aria-label="Zoom out"
                className="p-2 rounded-xl bg-[#101414] border border-[#202824] hover:border-[#00FF66] text-white cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs tabular-nums min-w-[3rem] text-center text-[#D0D7CE]">
                {Math.round(lightboxZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                aria-label="Zoom in"
                className="p-2 rounded-xl bg-[#101414] border border-[#202824] hover:border-[#00FF66] text-white cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <a
                href={activePhotoSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#101414] border border-[#202824] hover:border-[#00FF66] text-xs font-mono text-[#00FF66]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Original File</span>
              </a>

              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close modal"
                className="p-2 rounded-xl bg-[#101414] border border-[#202824] hover:border-[#00FF66] text-white cursor-pointer ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-5xl w-full mx-auto rounded-2xl border border-[#202824] bg-[#080A0A] overflow-auto flex items-center justify-center p-4">
            <img
              src={activePhotoSrc}
              alt={name}
              style={{
                transform: `scale(${lightboxZoom})`,
                transformOrigin: 'center center',
              }}
              className="max-h-[78vh] max-w-full object-contain transition-transform duration-150 rounded-lg shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}
