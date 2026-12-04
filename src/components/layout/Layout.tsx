import React, { Suspense, lazy, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useAppContext } from '../../context/ThemeContext';
import { ThreeErrorBoundary } from '../three/ThreeErrorBoundary';
import { Moon, Sun, Volume2, VolumeX } from 'lucide-react';

const IntroScene3D = lazy(() => import('../three/IntroScene3D'));

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const {
    introActive,
    introTransitioning,
    completeIntro,
    theme,
    toggleTheme,
    soundEnabled,
    toggleSound,
    prefersReducedMotion,
  } = useAppContext();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const isAdminRoute = pathname.startsWith('/admin');
  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#060908] text-[#F4F7F1]">
        {children}
      </div>
    );
  }

  const pageVisible = !introActive || introTransitioning;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F5] dark:bg-[#080A0A] text-[#111612] dark:text-[#F4F7F1] transition-colors duration-200">
      {introActive && (
        <ThreeErrorBoundary fallback={null} onError={completeIntro}>
          <Suspense fallback={null}>
            <IntroScene3D onComplete={completeIntro} />
          </Suspense>
        </ThreeErrorBoundary>
      )}

      <motion.div
        initial={false}
        animate={{
          opacity: pageVisible ? 1 : 0,
          y: pageVisible ? 0 : 12,
        }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 flex flex-col"
      >
        <Navbar />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />
      </motion.div>

      {/* Subtle bottom-right quick theme/audio switch */}
      <div className="hidden md:flex fixed bottom-5 right-5 z-30 items-center gap-1.5 p-1 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white/95 dark:bg-[#101414]/95 shadow-sm no-print">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#525C52] dark:text-[#929B91] hover:text-[#477D23] dark:hover:text-[#B5F36B] transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Audio On' : 'Audio Off'}
          className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#525C52] dark:text-[#929B91] hover:text-[#477D23] dark:hover:text-[#B5F36B] transition-colors cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-[#477D23] dark:text-[#B5F36B]" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
