import { useEffect, useRef } from 'react';

interface WindTunnelCanvasProps {
  teamPrimaryHex: string;
  layoutKey: string;
}

interface AeroBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  cx: number;
  cy: number;
  halfW: number;
  halfH: number;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) {
    return { r: 0, g: 210, b: 190 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function WindTunnelCanvas({ teamPrimaryHex, layoutKey }: WindTunnelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const colorRef = useRef(hexToRgb(teamPrimaryHex));
  const obstaclesRef = useRef<AeroBox[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });
  const dirtyBoxesRef = useRef(true);

  useEffect(() => {
    colorRef.current = hexToRgb(teamPrimaryHex);
  }, [teamPrimaryHex]);

  useEffect(() => {
    dirtyBoxesRef.current = true;
  }, [layoutKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId: number | null = null;
    let lastTime = performance.now();
    let phase = 0;

    const measureObstacles = () => {
      const nodes = document.querySelectorAll<HTMLElement>('[data-aero-body="true"]');
      const boxes: AeroBox[] = [];
      for (let i = 0; i < nodes.length; i += 1) {
        const rect = nodes[i].getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > height + 120 || rect.width < 40) {
          continue;
        }
        boxes.push({
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          cx: rect.left + rect.width * 0.5,
          cy: rect.top + rect.height * 0.5,
          halfW: rect.width * 0.5,
          halfH: rect.height * 0.5,
        });
      }
      obstaclesRef.current = boxes;
      dirtyBoxesRef.current = false;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirtyBoxesRef.current = true;
    };

    const onScroll = () => {
      dirtyBoxesRef.current = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    resize();
    measureObstacles();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!prefersReducedMotion) {
        phase += dt * 78;
      }

      if (dirtyBoxesRef.current) {
        measureObstacles();
      }

      ctx.clearRect(0, 0, width, height);

      const { r, g, b } = colorRef.current;
      const obstacles = obstaclesRef.current;
      const ptr = pointerRef.current;

      const lineCount = width < 640 ? 10 : width < 1024 ? 14 : 18;
      const stepX = width < 640 ? 32 : 26;
      const numSamples = Math.ceil(width / stepX) + 1;

      for (let lineIdx = 0; lineIdx < lineCount; lineIdx += 1) {
        const baseY = ((lineIdx + 0.5) / lineCount) * height;
        const lineOffsetPhase = phase * (0.92 + (lineIdx % 3) * 0.08) + lineIdx * 54;

        let maxLocalAccel = 0;
        const ptsX: number[] = new Array(numSamples);
        const ptsY: number[] = new Array(numSamples);

        for (let s = 0; s < numSamples; s += 1) {
          const x = s * stepX;
          let y = baseY + Math.sin((x - lineOffsetPhase) * 0.0055 + lineIdx * 0.7) * 2.2;
          let accel = 0;

          // Smooth potential-flow deflection around floating dashboard cards
          for (let j = 0; j < obstacles.length; j += 1) {
            const box = obstacles[j];
            const dx = x - box.cx;
            const spanX = box.halfW + 92;
            if (Math.abs(dx) > spanX) continue;

            const dy = y - box.cy;
            const spanY = box.halfH + 74;
            if (Math.abs(dy) > spanY) continue;

            const nx = dx / spanX;
            const envX = Math.exp(-nx * nx * 2.45);
            const absDy = Math.abs(dy);
            const dirY = dy === 0 ? (lineIdx % 2 === 0 ? -1 : 1) : Math.sign(dy);

            const proximity = Math.max(0, 1 - absDy / spanY);
            const deflection = dirY * envX * proximity * (box.halfH * 0.42 + 24);
            y += deflection;

            // Venturi acceleration in narrow gaps along card edges
            if (absDy > box.halfH * 0.65 && absDy < spanY) {
              accel += envX * proximity * 0.85;
            }
          }

          // Smooth aerodynamic deflection around active pointer
          if (ptr.active) {
            const pdx = x - ptr.x;
            const pdy = y - ptr.y;
            const distSq = pdx * pdx + pdy * pdy;
            const cursorRadius = 115;
            if (distSq < cursorRadius * cursorRadius) {
              const dist = Math.sqrt(distSq) || 1;
              const falloff = 1 - dist / cursorRadius;
              const pushDir = pdy === 0 ? (lineIdx % 2 === 0 ? -1 : 1) : Math.sign(pdy);
              y += pushDir * falloff * falloff * 32;
              accel += falloff * 0.9;
            }
          }

          if (accel > maxLocalAccel) maxLocalAccel = accel;
          ptsX[s] = x;
          ptsY[s] = y;
        }

        // Laminar base smoke trail (12%–18% opacity)
        const baseAlpha = Math.min(0.18, 0.12 + maxLocalAccel * 0.045);
        ctx.beginPath();
        ctx.moveTo(ptsX[0], ptsY[0]);
        for (let s = 1; s < numSamples - 1; s += 1) {
          const midX = (ptsX[s] + ptsX[s + 1]) * 0.5;
          const midY = (ptsY[s] + ptsY[s + 1]) * 0.5;
          ctx.quadraticCurveTo(ptsX[s], ptsY[s], midX, midY);
        }
        ctx.lineTo(ptsX[numSamples - 1], ptsY[numSamples - 1]);

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${baseAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.setLineDash([]);
        ctx.stroke();

        // Accelerated Venturi smoke wisps traveling along deflected streamline (up to 22% opacity)
        if (!prefersReducedMotion) {
          const pulseAlpha = Math.min(0.22, 0.14 + maxLocalAccel * 0.08);
          const dashLen = 68 + Math.min(48, maxLocalAccel * 42);
          const gapLen = 210 + (lineIdx % 4) * 38;
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${pulseAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([dashLen, gapLen]);
          ctx.lineDashOffset = -(lineOffsetPhase * (1.25 + maxLocalAccel * 0.55));
          ctx.stroke();
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
    />
  );
}
