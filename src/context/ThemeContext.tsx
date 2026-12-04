import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { soundEngine } from '../lib/audio';

export type ThemeMode = 'dark' | 'light';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (next: ThemeMode) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  prefersReducedMotion: boolean;
  introActive: boolean;
  introTransitioning: boolean;
  setIntroTransitioning: (next: boolean) => void;
  completeIntro: () => void;
  replayIntro: () => void;
  localPhotoUrl: string | null;
  setLocalPhotoFile: (file: File | null) => void;
}

const INTRO_SESSION_KEY = 'aditya-dev-intro-seen';
const THEME_STORAGE_KEY = 'aditya-dev-theme';

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [localPhotoUrl, setLocalPhotoUrl] = useState<string | null>(null);
  const [introTransitioning, setIntroTransitioning] = useState(false);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [introActive, setIntroActive] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    if (window.location.pathname !== '/') {
      return false;
    }
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const setLocalPhotoFile = useCallback((file: File | null) => {
    setLocalPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playSelect();
      return next;
    });
  }, []);

  const completeIntro = useCallback(() => {
    setIntroTransitioning(false);
    setIntroActive(false);
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore storage failure
    }
  }, []);

  const replayIntro = useCallback(() => {
    if (prefersReducedMotion) return;
    try {
      sessionStorage.removeItem(INTRO_SESSION_KEY);
    } catch {
      // ignore
    }
    setIntroTransitioning(false);
    setIntroActive(true);
  }, [prefersReducedMotion]);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        soundEnabled,
        toggleSound,
        prefersReducedMotion,
        introActive,
        introTransitioning,
        setIntroTransitioning,
        completeIntro,
        replayIntro,
        localPhotoUrl,
        setLocalPhotoFile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
