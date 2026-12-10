import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { RealtimeProvider, useLiveQuery } from '@neon/realtime-react';
import type { SealedLiveQuery } from '@neon/realtime/client';
import { ArrowUp, ArrowUpRight, Eye, Lock, RotateCcw } from 'lucide-react';
import { useAppContext } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { siteConfig } from '../../config/site';
import { getRealtimeClient } from '../../lib/realtimeClient';
import {
  formatVisitorDigits,
  useVisitorCounter,
  type SiteVisitorLiveRow,
} from '../../hooks/useVisitorCounter';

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
  const { replayIntro, prefersReducedMotion } = useAppContext();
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const brand = profile?.brand || siteConfig.brand;
  const signature = profile?.signature || siteConfig.signature;
  const fullName = profile?.full_name || siteConfig.name;
  const role = profile?.role || siteConfig.title;
  const learningFocus = profile?.learning_focus || siteConfig.learningFocus;
  const educationShort = profile?.education_short || siteConfig.educationShort;
  const location = profile?.location || siteConfig.location;
  const email = profile?.email || siteConfig.email;
  const linkedinUrl =
    socialLinks.find((item) => item.platform.toLowerCase().includes('linkedin'))?.url ||
    siteConfig.linkedinUrl;
  const formattedTotal = formatVisitorDigits(visitorCount, 6);

  return (
    <footer className="border-t border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#050907]">
      {realtimeUrl && sealedQuery && (
        <RealtimeProvider client={getRealtimeClient(realtimeUrl)}>
          <NeonRealtimeVisitorBridge
            sealedQuery={sealedQuery}
            refreshQuery={refreshSealedQuery}
            onCount={onRealtimeCount}
          />
        </RealtimeProvider>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8 space-y-10">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Identity & Terminal Sign-off */}
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleReplay}
                className="font-mono text-lg font-bold tracking-tight text-[#111612] dark:text-[#00FF41] hover:opacity-80 transition-opacity cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#477D23] dark:focus-visible:outline-[#00FF41]"
                title="Replay Cinematic Hacker Intro"
              >
                {brand}
              </button>
              <p className="text-sm font-medium text-[#477D23] dark:text-[#6BFF91]">
                {role} · {learningFocus}
              </p>
              <p className="text-sm text-[#525C52] dark:text-[#9CA3AF] max-w-md leading-relaxed">
                {fullName} — {educationShort} · {location}.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5] dark:bg-[#0B120E] font-mono text-xs text-[#525C52] dark:text-[#9CA3AF] max-w-full">
              <span className="text-[#477D23] dark:text-[#00FF41] shrink-0">root@aditya:~$</span>
              <span className="truncate text-[#111612] dark:text-[#E5E7EB]">
                Thanks for exploring my portfolio.
              </span>
              <span
                aria-hidden="true"
                className="inline-block w-1.5 h-3.5 bg-[#477D23] dark:bg-[#00FF41] terminal-cursor-blink shrink-0"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {!prefersReducedMotion && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] text-xs font-mono font-medium text-[#111612] dark:text-[#E5E7EB] hover:border-[#477D23] dark:hover:border-[#00FF41] hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#477D23] dark:focus-visible:outline-[#00FF41]"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Replay Intro</span>
                </button>
              )}

              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] text-xs font-mono font-medium text-[#111612] dark:text-[#E5E7EB] hover:border-[#477D23] dark:hover:border-[#00FF41] hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#477D23] dark:focus-visible:outline-[#00FF41]"
              >
                <ArrowUp className="w-3.5 h-3.5 shrink-0" />
                <span>Back to Top</span>
              </button>
            </div>
          </div>

          {/* Explore Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#111612] dark:text-[#E5E7EB] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#525C52] dark:text-[#9CA3AF]">
              <li>
                <Link
                  to="/about"
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/projects"
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  to="/skills"
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                >
                  Skills
                </Link>
              </li>
              <li>
                <Link
                  to="/education"
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                >
                  Education
                </Link>
              </li>
              <li>
                <Link
                  to="/experience"
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                >
                  Experience
                </Link>
              </li>
              <li>
                <Link
                  to="/certificates"
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                >
                  Certificates
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect & Resources */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#111612] dark:text-[#E5E7EB] mb-4">
              Connect
            </h3>
            <ul className="space-y-2.5 text-sm text-[#525C52] dark:text-[#9CA3AF]">
              <li>
                <Link
                  to="/resume"
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                >
                  Resume
                </Link>
              </li>
              <li>
                <Link
                  to="/terminal"
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                >
                  CLI Terminal
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors break-all"
                >
                  {email}
                </a>
              </li>
              {socialLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                    className="inline-flex items-center gap-1 hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors"
                  >
                    <span>{link.platform}</span>
                    {!link.url.startsWith('mailto:') && (
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Clean Bottom Bar: Copyright, Signature </AS> -> LinkedIn, DB Visitor Counter, CMS */}
        <div className="pt-6 border-t border-[#E4E8E0] dark:border-[#1A261F] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#525C52] dark:text-[#9CA3AF]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>© 2025 {fullName}. All rights reserved.</span>
            <span aria-hidden="true">·</span>
            <span>{location}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            {/* Clickable Developer Signature -> LinkedIn */}
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${fullName} LinkedIn profile (${signature})`}
              title="Open LinkedIn profile"
              className="group inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5] dark:bg-[#0B120E] font-mono text-sm font-bold tracking-tight text-[#477D23] dark:text-[#00FF41] hover:border-[#477D23] dark:hover:border-[#00FF41] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#477D23] dark:focus-visible:outline-[#00FF41]"
            >
              <span>{signature}</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                aria-hidden="true"
              />
            </a>

            {/* Exact DB-Synced Global Visitor Counter */}
            <div
              className="inline-flex items-center gap-2 px-3 min-h-[40px] rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5] dark:bg-[#0B120E] font-mono text-xs"
              title={
                visitorConfigured
                  ? 'Total verified portfolio visitors from PostgreSQL'
                  : 'Visitor counter database unavailable'
              }
              aria-label={
                formattedTotal ? `Total visitors: ${formattedTotal}` : 'Total visitors unavailable'
              }
            >
              <Eye className="w-3.5 h-3.5 text-[#477D23] dark:text-[#00FF41] shrink-0" aria-hidden="true" />
              <span className="text-[#525C52] dark:text-[#9CA3AF] whitespace-nowrap">
                Total Visitors:
              </span>
              <span className="font-bold text-[#111612] dark:text-[#00FF41] tracking-wider tabular-nums">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={formattedTotal ?? (visitorLoading ? 'loading' : 'offline')}
                    initial={prefersReducedMotion ? false : { y: 4, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { y: -4, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {formattedTotal ?? (visitorLoading ? '......' : 'UNAVAILABLE')}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>

            <Link
              to="/admin/login"
              aria-label="Owner CMS login"
              title="Owner Dashboard"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] hover:border-[#477D23] dark:hover:border-[#00FF41]/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#477D23] dark:focus-visible:outline-[#00FF41]"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
