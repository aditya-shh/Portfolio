import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { useAppContext } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';

const CHAPTER_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'research', label: 'Research' },
];

const SCROLL_SECTION_IDS = [
  'home',
  'about',
  'skills',
  'projects',
  'experience',
  'certificates',
  'research',
  'contact',
];

const MOBILE_ROUTE_LINKS = [
  { to: '/resume', label: 'Resume' },
  { to: '/terminal', label: 'Terminal' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeChapter, setActiveChapter] = useState('home');
  const { theme, toggleTheme, soundEnabled, toggleSound, replayIntro, prefersReducedMotion } =
    useAppContext();
  const { profile } = usePortfolioData();
  const navigate = useNavigate();
  const location = useLocation();
  const brand = profile?.brand || '</Aditya>';
  const isHomePage = location.pathname === '/';

  const handleBrandClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    replayIntro();
    if (!isHomePage) {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleChapterClick = (sectionId: string) => {
    setMobileOpen(false);
    setActiveChapter(sectionId);
    if (isHomePage) {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        if (window.location.hash !== `#${sectionId}`) {
          window.history.replaceState(null, '', sectionId === 'home' ? '/' : `/#${sectionId}`);
        }
        return;
      }
    }
    navigate(sectionId === 'home' ? '/' : `/#${sectionId}`);
  };

  useEffect(() => {
    setMobileOpen(false);
    if (isHomePage && location.hash) {
      const hashId = location.hash.replace(/^#/, '');
      if (SCROLL_SECTION_IDS.includes(hashId)) {
        setActiveChapter(hashId);
      }
    } else if (isHomePage && !location.hash) {
      setActiveChapter('home');
    }
  }, [isHomePage, location.pathname, location.hash]);

  useEffect(() => {
    if (!isHomePage) return;

    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;

      // Highlight Contact when scrolled to the very bottom of the document
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom && document.getElementById('contact')) {
        setActiveChapter('contact');
        return;
      }

      const thresholdY = 160;
      let current = 'home';

      for (const id of SCROLL_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= thresholdY) {
          current = id;
        }
      }

      setActiveChapter(current);
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    if (!location.hash) {
      updateActiveSection();
    }
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [isHomePage, location.hash]);

  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';

  const checkLinkActive = (id: string) => {
    if (isHomePage) {
      return activeChapter === id;
    }
    if (id === 'home') return false;
    if (id === 'projects') {
      return normalizedPath.startsWith('/projects') || normalizedPath === '/mini-projects';
    }
    if (id === 'experience') {
      return normalizedPath === '/experience' || normalizedPath === '/education';
    }
    return normalizedPath === `/${id}` || normalizedPath.startsWith(`/${id}/`);
  };

  const isResumeActive = normalizedPath === '/resume';
  const isContactActive = isHomePage
    ? activeChapter === 'contact'
    : normalizedPath === '/contact';

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 border-b border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5]/95 dark:bg-[#050907]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Consistent Brand Wordmark */}
        <button
          type="button"
          onClick={handleBrandClick}
          className="font-mono text-base sm:text-lg font-bold tracking-tight text-[#111612] dark:text-[#00FF41] hover:text-[#477D23] dark:hover:text-[#6BFF91] transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left min-h-[40px] px-1 focus-visible:outline-2 focus-visible:outline-[#00FF41]"
          title="Play Cinematic Hacker Intro"
        >
          {brand}
        </button>

        {/* Zone 2: Shared Consistent Navigation Links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5 xl:gap-6">
          {CHAPTER_LINKS.map((item) => {
            const active = checkLinkActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleChapterClick(item.id)}
                className={`relative text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer py-2 ${
                  active
                    ? 'text-[#477D23] dark:text-[#00FF41]'
                    : 'text-[#525C52] dark:text-[#9CA3AF] hover:text-[#111612] dark:hover:text-[#E5E7EB]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#477D23] dark:bg-[#00FF41]"
                  />
                )}
              </button>
            );
          })}

          <Link
            to="/resume"
            aria-current={isResumeActive ? 'page' : undefined}
            className={`relative text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-2 ${
              isResumeActive
                ? 'text-[#477D23] dark:text-[#00FF41]'
                : 'text-[#525C52] dark:text-[#9CA3AF] hover:text-[#111612] dark:hover:text-[#E5E7EB]'
            }`}
          >
            <span>Resume</span>
            {isResumeActive && (
              <motion.span
                layoutId="navbar-active-indicator"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#477D23] dark:bg-[#00FF41]"
              />
            )}
          </Link>
        </nav>

        {/* Zone 3: Contact Primary CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleChapterClick('contact')}
            className={`hidden lg:inline-flex items-center justify-center px-4 min-h-[40px] text-xs font-mono font-semibold rounded-lg transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${
              isContactActive
                ? 'bg-[#477D23] dark:bg-[#00FF41] text-white dark:text-[#050907] ring-2 ring-[#477D23]/40 dark:ring-[#00FF41]/40'
                : 'bg-[#477D23] dark:bg-[#00FF41] text-white dark:text-[#050907] hover:opacity-90'
            }`}
          >
            Contact
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] text-[#111612] dark:text-[#E5E7EB] hover:border-[#477D23] dark:hover:border-[#00FF41] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4E8E0] dark:border-[#1A261F] bg-[#F7F8F5] dark:bg-[#050907] px-4 py-4 space-y-4">
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {[...CHAPTER_LINKS, { id: 'contact', label: 'Contact' }].map((item) => {
              const active = checkLinkActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleChapterClick(item.id)}
                  className={`px-3 min-h-[44px] rounded-lg text-left text-sm font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#477D23] dark:border-[#00FF41] text-[#477D23] dark:text-[#00FF41] bg-white dark:bg-[#0B120E]'
                      : 'border-[#E4E8E0] dark:border-[#1A261F] text-[#111612] dark:text-[#E5E7EB]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            {MOBILE_ROUTE_LINKS.map((item) => {
              const active = normalizedPath === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 min-h-[44px] flex items-center rounded-lg text-sm font-medium border transition-colors ${
                    active
                      ? 'border-[#477D23] dark:border-[#00FF41] text-[#477D23] dark:text-[#00FF41] bg-white dark:bg-[#0B120E]'
                      : 'border-[#E4E8E0] dark:border-[#1A261F] text-[#111612] dark:text-[#E5E7EB] hover:border-[#477D23] dark:hover:border-[#00FF41]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 pt-2 border-t border-[#E4E8E0] dark:border-[#1A261F]">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 min-h-[44px] px-3 rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] text-xs font-mono font-medium text-[#111612] dark:text-[#E5E7EB] cursor-pointer"
            >
              Theme: {theme === 'dark' ? 'Dark' : 'Light'}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className="flex-1 min-h-[44px] px-3 rounded-lg border border-[#E4E8E0] dark:border-[#1A261F] text-xs font-mono font-medium text-[#111612] dark:text-[#E5E7EB] cursor-pointer"
            >
              Audio: {soundEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
