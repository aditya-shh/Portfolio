import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { RealtimeProvider, useLiveQuery } from '@neon/realtime-react';
import type { SealedLiveQuery } from '@neon/realtime/client';
import { useAppContext } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { getRealtimeClient } from '../../lib/realtimeClient';
import { useVisitorCounter, type SiteVisitorLiveRow } from '../../hooks/useVisitorCounter';
import { Eye, Lock, Moon, RotateCcw, Sun, Volume2, VolumeX } from 'lucide-react';

function NeonRealtimeVisitorBridge({
  sealedQuery,
  refreshQuery,
  onCount,
}: {
  sealedQuery: SealedLiveQuery<SiteVisitorLiveRow>;
  refreshQuery: () => Promise<SealedLiveQuery<SiteVisitorLiveRow>>;
  onCount: (count: number) => void;
}) {
  const { data } = useLiveQuery(sealedQuery, { refreshQuery });

  useEffect(() => {
    const row = data?.[0];
    if (!row) return;
    const parsed = Number(row.total_count);
    if (Number.isFinite(parsed)) {
      onCount(parsed);
    }
  }, [data, onCount]);

  return null;
}

export function Footer() {
  const { theme, toggleTheme, soundEnabled, toggleSound, replayIntro, prefersReducedMotion } =
    useAppContext();
  const { profile, socialLinks } = usePortfolioData();
  const {
    count: visitorCount,
    configured: visitorConfigured,
    loading: visitorLoading,
    realtimeUrl,
    sealedQuery,
    refreshSealedQuery,
    onRealtimeCount,
  } = useVisitorCounter();
  const navigate = useNavigate();

  const handleReplay = () => {
    navigate('/');
    replayIntro();
  };

  const brand = profile?.brand || '</Aditya>';
  const signature = profile?.signature || '</AS>';
  const fullName = profile?.full_name || 'Aditya Raj Shah';
  const role = profile?.role || 'Full-Stack Web Developer';
  const learningFocus = profile?.learning_focus || 'DevOps Learner';
  const educationShort = profile?.education_short || 'BE Computer Engineering · NCIT';
  const location = profile?.location || 'Kathmandu, Nepal';
  const website = profile?.website || 'https://adityarajshah.com.np';
  const email = profile?.email || 'adityaraj.shh@gmail.com';
  const linkedinLink = socialLinks.find((s) => s.platform.toLowerCase().includes('linkedin'))?.url;

  const formattedVisitorCount =
    visitorCount !== null ? visitorCount.toLocaleString('en-US') : visitorLoading ? '...' : '—';

  return (
    <footer className="border-t border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#0B0E0D]">
      {realtimeUrl && sealedQuery && (
        <RealtimeProvider client={getRealtimeClient(realtimeUrl)}>
          <NeonRealtimeVisitorBridge
            sealedQuery={sealedQuery}
            refreshQuery={refreshSealedQuery}
            onCount={onRealtimeCount}
          />
        </RealtimeProvider>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <button
              type="button"
              onClick={handleReplay}
              className="font-display text-lg font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1] hover:text-[#477D23] dark:hover:text-[#B5F36B] transition-colors cursor-pointer text-left focus:outline-none"
              title="Play Cinematic Hacker Intro"
            >
              {brand}
            </button>
            <p className="text-sm font-medium text-[#477D23] dark:text-[#B5F36B]">
              {role} | {learningFocus}
            </p>
            <p className="text-sm text-[#525C52] dark:text-[#929B91] max-w-md leading-relaxed">
              {fullName} · {educationShort} · {location}.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-xs font-medium text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </button>

              <button
                type="button"
                onClick={toggleSound}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-xs font-medium text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{soundEnabled ? 'Audio On' : 'Audio Off'}</span>
              </button>

              {!prefersReducedMotion && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-xs font-medium text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay Intro</span>
                </button>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#111612] dark:text-[#F4F7F1] mb-3">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-[#525C52] dark:text-[#929B91]">
              <li>
                <Link to="/about" className="hover:text-[#477D23] dark:hover:text-[#B5F36B]">
                  About
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[#477D23] dark:hover:text-[#B5F36B]">
                  Projects
                </Link>
              </li>
              <li>
                <Link to="/skills" className="hover:text-[#477D23] dark:hover:text-[#B5F36B]">
                  Skills
                </Link>
              </li>
              <li>
                <Link to="/certificates" className="hover:text-[#477D23] dark:hover:text-[#B5F36B]">
                  Certificates
                </Link>
              </li>
              <li>
                <Link to="/experience" className="hover:text-[#477D23] dark:hover:text-[#B5F36B]">
                  Experience
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#111612] dark:text-[#F4F7F1] mb-3">
              Connect &amp; Tools
            </h3>
            <ul className="space-y-2 text-sm text-[#525C52] dark:text-[#929B91]">
              <li>
                <Link to="/terminal" className="hover:text-[#477D23] dark:hover:text-[#B5F36B]">
                  Command Center
                </Link>
              </li>
              <li>
                <Link to="/resume" className="hover:text-[#477D23] dark:hover:text-[#B5F36B]">
                  Resume
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#477D23] dark:hover:text-[#B5F36B]">
                  Contact
                </Link>
              </li>
              {socialLinks.length > 0 ? (
                socialLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                      rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                      className="hover:text-[#477D23] dark:hover:text-[#B5F36B]"
                    >
                      {link.platform}
                    </a>
                  </li>
                ))
              ) : (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="hover:text-[#477D23] dark:hover:text-[#B5F36B]"
                  >
                    {email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E4E8E0] dark:border-[#202824] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#525C52] dark:text-[#929B91]">
          <span>
            © {new Date().getFullYear()} {fullName} · {website}
          </span>

          <div className="flex flex-wrap items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end">
            <div
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#101414] font-mono text-[11px]"
              title={
                visitorConfigured
                  ? 'Total portfolio visitors'
                  : 'Connect DATABASE_URL in Secrets to enable live PostgreSQL visitor counts'
              }
              aria-label={
                visitorCount !== null
                  ? `Total visitors: ${visitorCount}`
                  : 'Total visitors unavailable'
              }
            >
              <Eye className="w-3.5 h-3.5 text-[#477D23] dark:text-[#B5F36B] shrink-0" />
              <span className="text-[#525C52] dark:text-[#929B91]">Visitors</span>
              <span className="inline-flex min-w-[2ch] justify-end overflow-hidden font-semibold text-[#111612] dark:text-[#F4F7F1] tabular-nums">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={formattedVisitorCount}
                    initial={prefersReducedMotion ? false : { y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { y: -8, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {formattedVisitorCount}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>

            {linkedinLink ? (
              <a
                href={linkedinLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Aditya Raj Shah LinkedIn profile"
                title="Open LinkedIn Profile"
                className="font-mono text-sm font-bold tracking-tight text-[#477D23] dark:text-[#B5F36B] hover:opacity-80 transition-opacity"
              >
                {signature}
              </a>
            ) : (
              <span className="font-mono text-sm font-bold text-[#525C52] dark:text-[#929B91]">
                {signature}
              </span>
            )}

            <Link
              to="/admin/login"
              aria-label="Owner CMS login"
              title="Owner Dashboard"
              className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-[#E4E8E0] dark:border-[#202824] text-[#525C52] dark:text-[#6F7D73] hover:text-[#477D23] dark:hover:text-[#00FF66] hover:border-[#477D23] dark:hover:border-[#00FF66]/50 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
