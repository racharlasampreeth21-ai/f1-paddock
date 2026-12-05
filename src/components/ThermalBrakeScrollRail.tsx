import { useEffect, useRef, type MouseEvent } from 'react';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function heatToColor(heat: number): { stroke: string; glow: string; tempC: number } {
  const clamped = Math.min(1, Math.max(0, heat));
  // 0.0 -> matte dark carbon-ceramic (#475569)
  // 0.5 -> glowing thermal amber (#F59E0B)
  // 1.0 -> incandescent brake crimson (#EF4444)
  let r: number;
  let g: number;
  let b: number;

  if (clamped < 0.5) {
    const t = clamped / 0.5;
    r = Math.round(lerp(71, 245, t));
    g = Math.round(lerp(85, 158, t));
    b = Math.round(lerp(105, 11, t));
  } else {
    const t = (clamped - 0.5) / 0.5;
    r = Math.round(lerp(245, 239, t));
    g = Math.round(lerp(158, 52, t));
    b = Math.round(lerp(11, 42, t));
  }

  const glowAlpha = Math.min(0.85, clamped * 0.85);
  return {
    stroke: `rgb(${r}, ${g}, ${b})`,
    glow: `rgba(${r}, ${g}, ${b}, ${glowAlpha.toFixed(3)})`,
    tempC: Math.round(180 + clamped * 790),
  };
}

export function ThermalBrakeScrollRail() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const caliperRef = useRef<HTMLDivElement | null>(null);
  const rotorRingRef = useRef<SVGCircleElement | null>(null);
  const tempTextRef = useRef<HTMLSpanElement | null>(null);
  const mobileBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let lastEventTime = performance.now();
    let heat = 0;
    let lastFrameTime = performance.now();
    let rafId: number | null = null;
    let rotorAngle = 0;

    const updateVisuals = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      const { stroke, glow, tempC } = heatToColor(heat);

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${Math.max(0.03, progress).toFixed(4)})`;
        fillRef.current.style.backgroundColor = stroke;
        fillRef.current.style.boxShadow =
          heat > 0.05 ? `0 0 ${Math.round(8 + heat * 14)}px ${glow}` : 'none';
      }

      if (caliperRef.current && trackRef.current) {
        const trackH = trackRef.current.clientHeight || 180;
        const y = progress * Math.max(0, trackH - 22);
        caliperRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        caliperRef.current.style.borderColor = stroke;
        caliperRef.current.style.boxShadow =
          heat > 0.08 ? `0 0 ${Math.round(10 + heat * 14)}px ${glow}` : 'none';
      }

      if (rotorRingRef.current) {
        rotorRingRef.current.style.stroke = stroke;
        rotorRingRef.current.style.filter =
          heat > 0.08 ? `drop-shadow(0 0 ${Math.round(4 + heat * 6)}px ${glow})` : 'none';
        rotorRingRef.current.setAttribute(
          'transform',
          `rotate(${(rotorAngle % 360).toFixed(1)} 14 14)`,
        );
      }

      if (tempTextRef.current) {
        tempTextRef.current.textContent = `${tempC}°C`;
        tempTextRef.current.style.color = heat > 0.14 ? stroke : '#64748B';
      }

      if (mobileBarRef.current) {
        mobileBarRef.current.style.transform = `scaleX(${Math.max(0.02, progress).toFixed(4)})`;
        mobileBarRef.current.style.backgroundColor = stroke;
        mobileBarRef.current.style.boxShadow =
          heat > 0.08 ? `0 0 10px ${glow}` : 'none';
      }
    };

    const tick = (now: number) => {
      const dtMs = Math.min(64, now - lastFrameTime);
      lastFrameTime = now;

      // Cool smoothly back to matte dark gray within ~600ms after scrolling stops
      const idleMs = now - lastEventTime;
      if (idleMs > 30) {
        const decayFactor = Math.exp(-dtMs / 170);
        heat *= decayFactor;
        if (heat < 0.004) {
          heat = 0;
        }
      }

      updateVisuals();

      if (heat > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onScroll = () => {
      const now = performance.now();
      const currentY = window.scrollY;
      const dy = Math.abs(currentY - lastScrollY);
      const dtSec = Math.max(0.008, (now - lastEventTime) / 1000);
      const velocityPxPerSec = dy / dtSec;

      const targetHeat = Math.min(1, velocityPxPerSec / 2600);
      heat = Math.min(1, Math.max(heat * 0.85, targetHeat));
      rotorAngle += dy * 0.35;

      lastScrollY = currentY;
      lastEventTime = now;
      lastFrameTime = now;

      updateVisuals();
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onResize = () => updateVisuals();

    updateVisuals();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleTrackClick = (e: MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: ratio * docHeight, behavior: 'smooth' });
  };

  return (
    <>
      {/* Mobile subtle top thermal brake scroll hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] bg-white/[0.04] sm:hidden"
      >
        <div
          ref={mobileBarRef}
          className="h-full w-full origin-left"
          style={{ transform: 'scaleX(0.02)', backgroundColor: '#475569' }}
        />
      </div>

      {/* Desktop & Tablet Right-Edge Carbon-Ceramic Brake Rotor Telemetry Rail */}
      <aside
        aria-label="Thermal brake scroll telemetry rail"
        className="fixed right-2.5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:flex select-none"
      >
        {/* Miniature Carbon-Ceramic Perforated Brake Rotor Disc */}
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <circle
            cx="14"
            cy="14"
            r="10.5"
            fill="rgba(12, 16, 24, 0.85)"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
          <circle
            ref={rotorRingRef}
            cx="14"
            cy="14"
            r="7.8"
            fill="none"
            stroke="#475569"
            strokeWidth="2.8"
            strokeDasharray="3.2 2.4"
          />
          <circle
            cx="14"
            cy="14"
            r="2.8"
            fill="#1E293B"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="0.9"
          />
        </svg>

        {/* Interactive Click-to-Scroll Carbon-Ceramic Thermal Rail */}
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          role="presentation"
          title="Scroll position · Click to jump"
          className="relative h-48 w-2 cursor-pointer overflow-visible rounded-full border border-white/10 bg-[#0B0F17]/90 backdrop-blur-xs"
        >
          {/* Drilled brake rotor cooling perforations */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(255,255,255,0.45) 0.7px, transparent 0.9px)',
              backgroundSize: '6px 9px',
              backgroundPosition: 'center',
            }}
          />

          {/* Thermal progress fill */}
          <div
            ref={fillRef}
            className="pointer-events-none absolute inset-x-0 top-0 h-full origin-top rounded-full"
            style={{
              transform: 'scaleY(0.03)',
              backgroundColor: '#475569',
            }}
          />

          {/* Caliper Indicator Thumb */}
          <div
            ref={caliperRef}
            className="pointer-events-none absolute -left-[3px] top-0 h-[22px] w-[12px] rounded-xs border bg-[#0E131D]"
            style={{
              borderColor: '#475569',
              willChange: 'transform',
            }}
          />
        </div>

        {/* Live Brake Rotor Temperature Readout */}
        <span
          ref={tempTextRef}
          className="font-mono-tabular text-[10px] font-semibold tracking-tight text-slate-500"
        >
          180°C
        </span>
      </aside>
    </>
  );
}
