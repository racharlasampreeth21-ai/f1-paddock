import { useEffect, useRef, useState } from 'react';

interface ScrambleTextProps {
  value: string | number;
  triggerKey?: string | number;
  durationMs?: number;
  className?: string;
}

const NUMERIC_GLYPHS = '0123456789';
const ALPHA_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function scrambleString(target: string, rawProgress: number): string {
  const progress = Math.min(1, Math.max(0, rawProgress));
  const lockedCount = Math.floor(progress * target.length);
  let result = '';

  for (let i = 0; i < target.length; i += 1) {
    const ch = target[i];
    if (i < lockedCount || /[\s·.,:%#+\-/()°]/.test(ch)) {
      result += ch;
    } else if (/[0-9]/.test(ch)) {
      const rawIdx = i * 7 + Math.floor(progress * 97);
      const idx = ((rawIdx % NUMERIC_GLYPHS.length) + NUMERIC_GLYPHS.length) % NUMERIC_GLYPHS.length;
      result += NUMERIC_GLYPHS[idx] ?? '0';
    } else if (/[a-zA-Z]/.test(ch)) {
      const rawIdx = i * 11 + Math.floor(progress * 83);
      const idx = ((rawIdx % ALPHA_GLYPHS.length) + ALPHA_GLYPHS.length) % ALPHA_GLYPHS.length;
      const glyph = ALPHA_GLYPHS[idx] ?? 'A';
      result += ch === ch.toLowerCase() ? glyph.toLowerCase() : glyph;
    } else {
      result += ch;
    }
  }

  return result;
}

export function ScrambleText({
  value,
  triggerKey,
  durationMs = 150,
  className = '',
}: ScrambleTextProps) {
  const target = String(value);
  const [display, setDisplay] = useState(target);
  const hasMountedRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // Skip animation on initial mount so first paint is zero-latency
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      setDisplay(target);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || durationMs <= 0) {
      setDisplay(target);
      return;
    }

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.min(1, elapsed / durationMs);

      if (progress >= 1) {
        setDisplay(target);
        rafRef.current = null;
        return;
      }

      setDisplay(scrambleString(target, progress));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [target, triggerKey, durationMs]);

  return <span className={`tabular-nums ${className}`}>{display}</span>;
}
