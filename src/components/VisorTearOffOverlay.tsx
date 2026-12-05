import { useEffect, useRef, useState } from 'react';

interface VisorTearOffOverlayProps {
  transitionKey: string;
}

export function VisorTearOffOverlay({ transitionKey }: VisorTearOffOverlayProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    setActiveKey(transitionKey);
    const timer = window.setTimeout(() => {
      setActiveKey((current) => (current === transitionKey ? null : current));
    }, 280);

    return () => window.clearTimeout(timer);
  }, [transitionKey]);

  if (!activeKey) return null;

  return (
    <div
      key={activeKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* Translucent tinted visor film peeling diagonally across the viewport (260ms) */}
      <div className="visor-tearoff-film absolute inset-0" />

      {/* Anamorphic specular peel-crease beam sweeping corner to corner */}
      <div className="visor-tearoff-edge absolute inset-0" />
    </div>
  );
}
