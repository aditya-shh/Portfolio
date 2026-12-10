import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { soundEngine } from '../../lib/audio';
import { Check, Copy, FileText, Github, Globe, Linkedin, MapPin } from 'lucide-react';

export function DigitalIdentityCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useAppContext();
  const { profile, socialLinks } = usePortfolioData();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [copied, setCopied] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setPhotoFailed(false);
  }, [profile?.profile_image_url]);

  const brand = profile?.brand || '</Aditya>';
  const signature = profile?.signature || '</AS>';
  const fullName = profile?.full_name || 'Aditya Raj Shah';
  const role = profile?.role || 'Full-Stack Web Developer';
  const learningFocus = profile?.learning_focus || 'DevOps Learner';
  const educationShort = profile?.education_short || 'BE Computer Engineering · NCIT';
  const location = profile?.location || 'Kathmandu, Nepal';
  const email = profile?.email || 'adityaraj.shh@gmail.com';
  const website = profile?.website || 'https://adityarajshah.com.np';
  const githubUrl =
    socialLinks.find((s) => s.platform.toLowerCase().includes('github'))?.url ||
    `https://github.com/${profile?.github_username || 'adityashah01'}`;
  const linkedinUrl =
    socialLinks.find((s) => s.platform.toLowerCase().includes('linkedin'))?.url || '';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      soundEngine.playSelect();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const activePhotoSrc =
    (!photoFailed && profile?.profile_image_url)
      ? profile.profile_image_url
      : !photoFailed
        ? '/images/profile/aditya.png'
        : null;

  return (
    <div className="w-full max-w-md mx-auto lg:mx-0" style={{ perspective: '1100px' }}>
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transform: prefersReducedMotion
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 shadow-sm overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-100 transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(181, 243, 107, 0.12), transparent 55%)`,
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between text-xs font-mono text-[#525C52] dark:text-[#929B91] pb-4 border-b border-[#E4E8E0] dark:border-[#202824]">
            <span className="font-semibold text-[#477D23] dark:text-[#B5F36B]">{brand}</span>
            <span>{learningFocus}</span>
          </div>

          <div className="mt-5 flex items-start gap-4">
            <div className="w-20 h-20 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#080A0A] shrink-0 overflow-hidden flex flex-col items-center justify-center">
              {activePhotoSrc ? (
                <img
                  src={activePhotoSrc}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center px-2">
                  <div className="font-display text-lg font-bold tracking-tight text-[#477D23] dark:text-[#B5F36B]">
                    {signature}
                  </div>
                  <div className="text-[10px] font-mono text-[#525C52] dark:text-[#929B91] leading-tight mt-0.5">
                    Photo Slot
                  </div>
                </div>
              )}
            </div>

            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-[#111612] dark:text-[#F4F7F1] tracking-tight">
                {fullName}
              </h3>
              <p className="text-sm font-medium text-[#477D23] dark:text-[#B5F36B]">{role}</p>
              <p className="mt-1 text-xs text-[#525C52] dark:text-[#929B91]">{educationShort}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#525C52] dark:text-[#929B91]">
                <MapPin className="w-3 h-3 shrink-0" />
                <span>{location}</span>
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E4E8E0] dark:border-[#202824] space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F7F8F5] dark:bg-[#080A0A] border border-[#E4E8E0] dark:border-[#202824] px-3 py-2">
              <span className="font-mono text-xs text-[#111612] dark:text-[#F4F7F1] truncate">
                {email}
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#477D23] dark:text-[#B5F36B] hover:opacity-80 shrink-0 cursor-pointer"
                aria-label="Copy email address"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className="p-2 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn profile"
                    className="p-2 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {website && (
                  <a
                    href={website}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Personal website"
                    className="p-2 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>

              <Link
                to="/resume"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>View Resume</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
