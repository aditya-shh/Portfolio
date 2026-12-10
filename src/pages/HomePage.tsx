import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ChevronDown,
  FileText,
  Github,
  Linkedin,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import { useAppContext } from '../context/ThemeContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { HeroPortrait25D } from '../components/home/HeroPortrait25D';
import { PortfolioChapters } from '../components/home/PortfolioChapters';

export function HomePage() {
  const { replayIntro, prefersReducedMotion } = useAppContext();
  const { profile, socialLinks } = usePortfolioData();
  const location = useLocation();

  const brand = profile?.brand || '</Aditya>';
  const fullName = profile?.full_name || 'Aditya Raj Shah';
  const headline =
    profile?.subtitle || 'Computer Engineering Student | Full-Stack Developer | DevOps Learner';
  const heroIntro =
    profile?.hero_intro ||
    'I design reliable full-stack applications, explore cloud & DevOps workflows, and build practical software from concept to production.';
  const locationText = profile?.location || 'Kathmandu, Nepal';
  const educationShort = profile?.education_short || 'BE Computer Engineering · NCIT';

  const githubUrl =
    socialLinks.find((s) => s.platform.toLowerCase().includes('github'))?.url ||
    `https://github.com/${profile?.github_username || 'adityashah01'}`;
  const linkedinUrl =
    socialLinks.find((s) => s.platform.toLowerCase().includes('linkedin'))?.url || '';

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace(/^#/, '');
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.hash, prefersReducedMotion]);

  const scrollToAbout = () => {
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-cyber-grid overflow-x-clip">
      {/* CHAPTER 1: CLEAN MINIMAL INITIAL VIEWPORT HERO */}
      <section
        id="home"
        className="min-h-[calc(100vh-4rem)] max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-8 lg:pt-14 lg:pb-10 flex flex-col justify-between"
      >
        <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="font-mono text-xs sm:text-sm text-[#477D23] dark:text-[#00FF41] tracking-wide">
                {brand} · terminal://portfolio
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111612] dark:text-[#E5E7EB] text-balance">
                {fullName}
              </h1>
              <p className="font-mono text-xs sm:text-sm md:text-base font-medium text-[#477D23] dark:text-[#6BFF91] leading-relaxed">
                {headline}
              </p>
              <p className="text-base sm:text-lg text-[#525C52] dark:text-[#9CA3AF] leading-relaxed max-w-xl">
                {heroIntro}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-mono text-[#525C52] dark:text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1.5 text-[#111612] dark:text-[#E5E7EB]">
                <MapPin className="w-3.5 h-3.5 text-[#477D23] dark:text-[#00FF41]" />
                {locationText}
              </span>
              <span aria-hidden="true">·</span>
              <span>{educationShort}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={scrollToAbout}
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-xl text-sm font-mono font-semibold bg-[#477D23] dark:bg-[#00FF41] text-white dark:text-[#050907] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <span>Explore Portfolio</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <Link
                to="/resume"
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-xl text-sm font-mono font-semibold border border-[#E4E8E0] dark:border-[#1A261F] bg-white dark:bg-[#0B120E] text-[#111612] dark:text-[#E5E7EB] hover:border-[#477D23] dark:hover:border-[#00FF41] transition-colors whitespace-nowrap"
              >
                <FileText className="w-4 h-4 text-[#477D23] dark:text-[#00FF41]" />
                <span>View Resume</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm font-mono">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors min-h-[40px]"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              )}
              {linkedinUrl && (
                <>
                  <span className="text-[#E4E8E0] dark:text-[#1A261F]" aria-hidden="true">
                    /
                  </span>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors min-h-[40px]"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                </>
              )}
              {!prefersReducedMotion && (
                <>
                  <span className="text-[#E4E8E0] dark:text-[#1A261F]" aria-hidden="true">
                    /
                  </span>
                  <button
                    type="button"
                    onClick={replayIntro}
                    className="inline-flex items-center gap-1.5 text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors cursor-pointer min-h-[40px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay Intro</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <HeroPortrait25D />
          </div>
        </div>

        {/* Subtle Scroll-Down Indicator */}
        <div className="pt-8 flex justify-center">
          <button
            type="button"
            onClick={scrollToAbout}
            aria-label="Scroll down to About section"
            className="inline-flex flex-col items-center gap-1.5 px-4 py-2 text-xs font-mono text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] transition-colors cursor-pointer"
          >
            <span className="uppercase tracking-[0.22em] text-[10px]">Scroll to explore</span>
            <motion.span
              animate={prefersReducedMotion ? undefined : { y: [0, 5, 0] }}
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
              }
            >
              <ChevronDown className="w-4 h-4 text-[#477D23] dark:text-[#00FF41]" />
            </motion.span>
          </button>
        </div>
      </section>

      {/* CHAPTERS 2 THROUGH 8 */}
      <PortfolioChapters />
    </div>
  );
}
