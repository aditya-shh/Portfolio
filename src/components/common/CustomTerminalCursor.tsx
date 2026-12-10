import { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../context/ThemeContext';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input[type="submit"], input[type="button"], summary, .interactive-card';
const TEXT_INPUT_SELECTOR =
  'input:not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]';

function isElementOverLightSurface(el: HTMLElement | null, fallbackDark: boolean): boolean {
  let node: HTMLElement | null = el;
  while (node && node !== document.documentElement) {
    const bg = window.getComputedStyle(node).backgroundColor;
    const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (match) {
      const alpha = match[4] !== undefined ? Number(match[4]) : 1;
      if (alpha > 0.15) {
        const r = Number(match[1]) / 255;
        const g = Number(match[2]) / 255;
        const b = Number(match[3]) / 255;
        const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        return luminance > 0.55;
      }
    }
    node = node.parentElement;
  }
  return !fallbackDark;
}

export function CustomTerminalCursor() {
  const { theme, prefersReducedMotion } = useAppContext();
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [onLightSurface, setOnLightSurface] = useState(() => theme === 'light');

  useEffect(() => {
    setOnLightSurface(theme === 'light');
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) {
      setEnabled(false);
      return;
    }

    const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const finePointer = window.matchMedia?.('(pointer: fine)').matches ?? true;
    if (coarsePointer && !finePointer) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;
    let hasMoved = false;

    const updateCursorClass = (hideNative: boolean) => {
      document.documentElement.classList.toggle('terminal-cursor-active', hideNative);
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasMoved) {
        currentX = targetX;
        currentY = targetY;
        hasMoved = true;
        setVisible(true);
      }

      const target = e.target as HTMLElement | null;
      const inTextInput = Boolean(target?.closest(TEXT_INPUT_SELECTOR));
      const overInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));

      setIsHovering(overInteractive);
      setOnLightSurface(isElementOverLightSurface(target, theme === 'dark'));
      updateCursorClass(!inTextInput);
    };

    const onMouseLeave = () => {
      setVisible(false);
      updateCursorClass(false);
    };

    const onMouseEnter = () => {
      if (hasMoved) setVisible(true);
    };

    const onPointerDown = () => setIsClicking(true);
    const onPointerUp = () => setIsClicking(false);

    const tick = () => {
      currentX += (targetX - currentX) * 0.42;
      currentY += (targetY - currentY) * 0.42;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      updateCursorClass(false);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [enabled, theme]);

  if (!enabled || !visible) return null;

  const textColor = onLightSurface ? '#059669' : '#10B981';
  const textShadow = onLightSurface
    ? isHovering
      ? '0 1px 0 #064E3B, 0 0 10px rgba(5, 150, 105, 0.42), 0 0 4px rgba(6, 78, 59, 0.35)'
      : '0 1px 0 #064E3B, 0 0 6px rgba(5, 150, 105, 0.28)'
    : isHovering
      ? '0 1px 2px rgba(2, 44, 34, 0.9), 0 0 12px rgba(16, 185, 129, 0.55), 0 0 5px rgba(6, 95, 70, 0.5)'
      : '0 1px 2px rgba(2, 44, 34, 0.85), 0 0 8px rgba(16, 185, 129, 0.36)';

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[9999] pointer-events-none select-none will-change-transform"
      style={{ transform: 'translate3d(-100px, -100px, 0)' }}
    >
      <span
        className={`inline-flex items-baseline -translate-x-1/4 -translate-y-1/4 font-mono text-[28px] lg:text-[30px] leading-none font-bold tracking-tighter transition-transform duration-150 ${
          isClicking ? 'scale-95' : isHovering ? 'scale-115' : 'scale-100'
        }`}
        style={{
          color: textColor,
          textShadow,
        }}
      >
        <span>&gt;</span>
        <span className="terminal-cursor-blink">_</span>
      </span>
    </div>
  );
}
