import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../lib/audio';

export type ThemeMode = 'dark' | 'light';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (next: ThemeMode) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  musicPlaying: boolean;
  musicError: boolean;
  toggleMusic: () => void;
  prefersReducedMotion: boolean;
  introActive: boolean;
  introTransitioning: boolean;
  setIntroTransitioning: (next: boolean) => void;
  completeIntro: () => void;
  replayIntro: () => void;
}

const INTRO_SESSION_KEY = 'aditya-dev-intro-seen';
const THEME_STORAGE_KEY = 'aditya-dev-theme';

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  // Intro sound effects ON by default; background music OFF by default until explicit click
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);
  const [introTransitioning, setIntroTransitioning] = useState(false);

  useEffect(() => {
    soundEngine.setEnabled(true);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const audio = new Audio('/audio/ambient-walk.wav');
    audio.loop = true;
    audio.volume = 0.18;
    audio.muted = true;
    audio.preload = 'metadata';

    const onError = () => {
      setMusicError(true);
      setMusicPlaying(false);
    };
    const onEnded = () => setMusicPlaying(false);

    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);
    musicAudioRef.current = audio;

    return () => {
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
      audio.src = '';
      musicAudioRef.current = null;
    };
  }, []);

  const startMusic = useCallback(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;
    audio.muted = false;
    audio.volume = 0.18;
    audio
      .play()
      .then(() => {
        setMusicPlaying(true);
        setMusicError(false);
      })
      .catch(() => {
        audio.muted = true;
        setMusicPlaying(false);
        setMusicError(true);
      });
  }, []);

  const pauseMusic = useCallback(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;
    audio.pause();
    audio.muted = true;
    setMusicPlaying(false);
  }, []);

  const toggleMusic = useCallback(() => {
    if (musicPlaying) {
      pauseMusic();
    } else {
      startMusic();
    }
  }, [musicPlaying, pauseMusic, startMusic]);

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
      if (next) {
        soundEngine.playSelect();
      } else {
        pauseMusic();
      }
      return next;
    });
  }, [pauseMusic]);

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
        musicPlaying,
        musicError,
        toggleMusic,
        prefersReducedMotion,
        introActive,
        introTransitioning,
        setIntroTransitioning,
        completeIntro,
        replayIntro,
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
