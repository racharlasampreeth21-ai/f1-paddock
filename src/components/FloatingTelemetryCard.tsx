import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

interface FloatingTelemetryCardProps {
  children: ReactNode;
  xrayOverlay?: ReactNode;
  className?: string;
  contentClassName?: string;
  radiusClass?: string;
  enableTilt?: boolean;
  enableReticle?: boolean;
  tiltMaxDeg?: number;
}

export function FloatingTelemetryCard({
  children,
  xrayOverlay,
  className = '',
  contentClassName = '',
  radiusClass = 'rounded-xl',
  enableTilt = true,
  enableReticle = true,
  tiltMaxDeg = 2.5,
}: FloatingTelemetryCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const isHoveringRef = useRef(false);
  const targetPosRef = useRef({ x: 0, y: 0 });
  const currentPosRef = useRef({ x: 0, y: 0 });
  const targetTiltRef = useRef({ rx: 0, ry: 0, lift: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0, lift: 0 });
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const runFrame = useCallback(() => {
    const card = cardRef.current;
    if (!card) {
      rafRef.current = null;
      return;
    }

    const posEase = 0.24;
    const tiltEase = 0.16;

    const cp = currentPosRef.current;
    const tp = targetPosRef.current;
    cp.x += (tp.x - cp.x) * posEase;
    cp.y += (tp.y - cp.y) * posEase;

    const ct = currentTiltRef.current;
    const tt = targetTiltRef.current;
    ct.rx += (tt.rx - ct.rx) * tiltEase;
    ct.ry += (tt.ry - ct.ry) * tiltEase;
    ct.lift += (tt.lift - ct.lift) * tiltEase;

    card.style.setProperty('--mouse-x', `${cp.x.toFixed(1)}px`);
    card.style.setProperty('--mouse-y', `${cp.y.toFixed(1)}px`);

    if (enableTilt && !reducedMotionRef.current) {
      card.style.transform = `perspective(1000px) rotateX(${ct.rx.toFixed(3)}deg) rotateY(${ct.ry.toFixed(3)}deg) translate3d(0, ${ct.lift.toFixed(2)}px, 0)`;
    }

    if (reticleRef.current && enableReticle && !reducedMotionRef.current) {
      reticleRef.current.style.transform = `translate3d(${cp.x.toFixed(1)}px, ${cp.y.toFixed(1)}px, 0)`;
    }

    const settledPos = Math.abs(tp.x - cp.x) < 0.15 && Math.abs(tp.y - cp.y) < 0.15;
    const settledTilt =
      Math.abs(tt.rx - ct.rx) < 0.01 &&
      Math.abs(tt.ry - ct.ry) < 0.01 &&
      Math.abs(tt.lift - ct.lift) < 0.04;

    if (!isHoveringRef.current && settledPos && settledTilt) {
      if (enableTilt && !reducedMotionRef.current) {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
      }
      rafRef.current = null;
      return;
    }

    rafRef.current = requestAnimationFrame(runFrame);
  }, [enableReticle, enableTilt]);

  const ensureLoop = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(runFrame);
    }
  }, [runFrame]);

  const updatePointerTarget = useCallback(
    (e: PointerEvent<HTMLDivElement>, snapPosition = false) => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      targetPosRef.current.x = x;
      targetPosRef.current.y = y;

      if (snapPosition) {
        currentPosRef.current.x = x;
        currentPosRef.current.y = y;
      }

      if (enableTilt && !reducedMotionRef.current && rect.width > 0 && rect.height > 0) {
        const normX = (x / rect.width - 0.5) * 2; // -1 to 1
        const normY = (y / rect.height - 0.5) * 2; // -1 to 1
        const clampedMax = Math.min(2.5, Math.max(0.5, tiltMaxDeg));
        targetTiltRef.current.rx = -normY * clampedMax;
        targetTiltRef.current.ry = normX * clampedMax;
        targetTiltRef.current.lift = -4;
      }
    },
    [enableTilt, tiltMaxDeg],
  );

  const handlePointerEnter = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') return;
      isHoveringRef.current = true;
      if (cardRef.current) {
        cardRef.current.style.setProperty('--spotlight-opacity', '1');
      }
      if (reticleRef.current && enableReticle && !reducedMotionRef.current) {
        reticleRef.current.style.opacity = '1';
      }
      updatePointerTarget(e, true);
      ensureLoop();
    },
    [enableReticle, ensureLoop, updatePointerTarget],
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') return;
      if (!isHoveringRef.current) {
        isHoveringRef.current = true;
        if (cardRef.current) {
          cardRef.current.style.setProperty('--spotlight-opacity', '1');
        }
        if (reticleRef.current && enableReticle && !reducedMotionRef.current) {
          reticleRef.current.style.opacity = '1';
        }
      }
      updatePointerTarget(e, false);
      ensureLoop();
    },
    [enableReticle, ensureLoop, updatePointerTarget],
  );

  const handlePointerLeave = useCallback(() => {
    isHoveringRef.current = false;
    targetTiltRef.current = { rx: 0, ry: 0, lift: 0 };
    if (cardRef.current) {
      cardRef.current.style.setProperty('--spotlight-opacity', '0');
    }
    if (reticleRef.current) {
      reticleRef.current.style.opacity = '0';
    }
    ensureLoop();
  }, [ensureLoop]);

  return (
    <div
      ref={cardRef}
      data-aero-body="true"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`telemetry-card-surface group relative border border-white/[0.09] backdrop-blur-md ${radiusClass} ${className}`}
    >
      {/* Crisp 1px top specular highlight edge powered by active team primary */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-px ${radiusClass}`}
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 22%, var(--team-primary) 50%, rgba(255,255,255,0.22) 78%, transparent 100%)',
          opacity: 0.72,
        }}
      />

      {/* Pointer-following dynamic border illumination */}
      <div
        aria-hidden="true"
        className={`telemetry-border-spotlight pointer-events-none absolute -inset-px z-20 ${radiusClass}`}
      />

      {/* Procedural 2x2 carbon-fiber weave revealed strictly inside 180px cursor spotlight */}
      <div
        aria-hidden="true"
        className={`telemetry-carbon-weave pointer-events-none absolute inset-0 z-0 overflow-hidden ${radiusClass}`}
      />

      {/* Metallic F1 paint micro-flake specular glint inside 180px cursor cone */}
      <div
        aria-hidden="true"
        className={`telemetry-micro-flake pointer-events-none absolute inset-0 z-0 overflow-hidden ${radiusClass}`}
      />

      {/* Subtle ambient livery wash tracking cursor */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${radiusClass}`}
        style={{
          background:
            'radial-gradient(300px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), var(--team-glow) 0%, transparent 72%)',
          opacity: 'var(--spotlight-opacity, 0)',
          transition: 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />

      {/* Base card content */}
      <div className={`relative z-10 ${contentClassName}`}>{children}</div>

      {/* Optional cursor-revealed X-Ray telemetry spotlight layer */}
      {xrayOverlay && (
        <div
          aria-hidden="true"
          className={`telemetry-xray-mask pointer-events-none absolute inset-0 z-30 overflow-hidden bg-[#0A0E16]/95 ${radiusClass}`}
        >
          <div
            className="h-full w-full"
            style={{
              background:
                'radial-gradient(200px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), color-mix(in srgb, var(--team-primary) 15%, rgba(10, 14, 22, 0.96)) 0%, rgba(10, 14, 22, 0.98) 72%)',
            }}
          >
            {xrayOverlay}
          </div>
        </div>
      )}

      {/* Lightweight GPU-accelerated team-colored crosshair reticle */}
      {enableReticle && (
        <div
          ref={reticleRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-40 -ml-3.5 -mt-3.5 h-7 w-7 opacity-0 transition-opacity duration-150"
          style={{ willChange: 'transform, opacity' }}
        >
          <svg
            viewBox="0 0 28 28"
            fill="none"
            className="h-full w-full"
            style={{
              color: 'var(--team-primary)',
              filter: 'drop-shadow(0 0 5px var(--team-glow))',
            }}
          >
            <circle cx="14" cy="14" r="6.5" stroke="currentColor" strokeWidth="1" opacity="0.7" />
            <path
              d="M14 2V6.5M14 21.5V26M2 14H6.5M21.5 14H26"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="14" cy="14" r="1.35" fill="var(--team-secondary)" />
          </svg>
        </div>
      )}
    </div>
  );
}
