import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAppContext } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';

const PRIMARY_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/skills', label: 'Skills' },
  { to: '/certificates', label: 'Certificates' },
  { to: '/resume', label: 'Resume' },
];

const MOBILE_LINKS = [
  ...PRIMARY_LINKS,
  { to: '/experience', label: 'Experience' },
  { to: '/terminal', label: 'Terminal' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme, soundEnabled, toggleSound, replayIntro } = useAppContext();
  const { profile } = usePortfolioData();
  const navigate = useNavigate();
  const brand = profile?.brand || '</Aditya>';

  const handleBrandClick = (e: React.MouseEvent) => {
    e.preventDefault();
    replayIntro();
    if (window.location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-200 ${
        scrolled
          ? 'border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5]/85 dark:bg-[#080A0A]/85'
          : 'border-[#E4E8E0]/70 dark:border-[#202824]/70 bg-[#F7F8F5]/95 dark:bg-[#080A0A]/95'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (clicks replay intro) */}
        <button
          type="button"
          onClick={handleBrandClick}
          className="font-display text-lg font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1] hover:text-[#477D23] dark:hover:text-[#B5F36B] transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left focus:outline-none"
          title="Play Cinematic Hacker Intro"
        >
          {brand}
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-5 lg:gap-6">
          {PRIMARY_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 transition-colors underline-offset-8 ${
                  isActive
                    ? 'text-[#477D23] dark:text-[#B5F36B] underline'
                    : 'text-[#525C52] dark:text-[#929B91] hover:text-[#111612] dark:hover:text-[#F4F7F1] hover:underline'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Contact primary CTA + Mobile Drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact"
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            Contact
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1] cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#080A0A] px-4 py-4 space-y-4">
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {MOBILE_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                    isActive
                      ? 'border-[#477D23] dark:border-[#B5F36B] text-[#477D23] dark:text-[#B5F36B] bg-white dark:bg-[#101414]'
                      : 'border-[#E4E8E0] dark:border-[#202824] text-[#111612] dark:text-[#F4F7F1]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 pt-2 border-t border-[#E4E8E0] dark:border-[#202824]">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 py-2.5 px-3 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-xs font-medium text-[#111612] dark:text-[#F4F7F1] cursor-pointer"
            >
              Theme: {theme === 'dark' ? 'Dark' : 'Light'}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className="flex-1 py-2.5 px-3 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-xs font-medium text-[#111612] dark:text-[#F4F7F1] cursor-pointer"
            >
              Audio: {soundEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
