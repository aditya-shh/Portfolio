import React, { Suspense, lazy, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useAppContext } from '../../context/ThemeContext';
import { ThreeErrorBoundary } from '../three/ThreeErrorBoundary';
import { Moon, Music, Sun, Volume2, VolumeX } from 'lucide-react';
import { CustomTerminalCursor } from '../common/CustomTerminalCursor';

const IntroScene3D = lazy(() => import('../three/IntroScene3D'));

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname, hash } = useLocation();
  const {
    introActive,
    introTransitioning,
    completeIntro,
    theme,
    toggleTheme,
    soundEnabled,
    toggleSound,
    musicPlaying,
    musicError,
    toggleMusic,
    prefersReducedMotion,
  } = useAppContext();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      }, 80);
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, prefersReducedMotion]);

  const isAdminRoute = pathname.startsWith('/admin');
  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#050907] text-[#E5E7EB]">
        <CustomTerminalCursor />
        {children}
      </div>
    );
  }

  const pageVisible = !introActive || introTransitioning;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F5] dark:bg-[#050907] text-[#111612] dark:text-[#E5E7EB] transition-colors duration-200 overflow-x-hidden">
      <CustomTerminalCursor />

      {/* Persistent Fixed Navbar stays mounted outside page transitions */}
      <Navbar />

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
        }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 flex flex-col pt-16"
      >
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />
      </motion.div>

      {/* Bottom-left utility controls: Theme, Sound FX, and Background Music side by side (hidden during intro) */}
      {!introActive && (
        <div className="flex fixed bottom-4 left-4 z-40 items-center gap-1 p-1 rounded-xl border border-[#E4E8E0] dark:border-[#1B3124] bg-white/95 dark:bg-[#080E0B]/95 backdrop-blur-md shadow-lg no-print font-mono text-xs">
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] hover:bg-[#477D23]/10 dark:hover:bg-[#00FF41]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00FF41]"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute interface sound effects' : 'Enable interface sound effects'}
            title={soundEnabled ? 'Sound FX On' : 'Sound FX Off'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] hover:bg-[#477D23]/10 dark:hover:bg-[#00FF41]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00FF41]"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#477D23] dark:text-[#00FF41]" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleMusic}
            aria-pressed={musicPlaying}
            aria-label={musicPlaying ? 'Pause background music' : 'Play calm background music'}
            title={
              musicError
                ? 'Background music unavailable — tap to retry'
                : musicPlaying
                  ? 'Pause background music'
                  : 'Play calm background music'
            }
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#525C52] dark:text-[#9CA3AF] hover:text-[#477D23] dark:hover:text-[#00FF41] hover:bg-[#477D23]/10 dark:hover:bg-[#00FF41]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00FF41]"
          >
            <Music
              className={`w-4 h-4 ${
                musicPlaying ? 'text-[#477D23] dark:text-[#00FF41]' : 'opacity-70'
              }`}
            />
          </button>
        </div>
      )}
    </div>
  );
}
