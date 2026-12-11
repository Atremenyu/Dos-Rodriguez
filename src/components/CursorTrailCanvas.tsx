import React, { useEffect, useRef } from 'react';

interface TrailDot {
  x: number;
  y: number;
  color: string;
  bornAt: number;
}

const TRAIL_COLORS = ['#D4322B', '#E89D3C', '#2BA676', '#1D1B1A'];
const LIFETIME_MS = 360;

export const CursorTrailCanvas: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || motionOff) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const dots: TrailDot[] = [];
    let lastKey = '';
    let colorSeq = 0;
    let rafId = 0;

    const renderFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      let writeIdx = 0;
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        const age = now - dot.bornAt;
        if (age >= LIFETIME_MS) continue;

        dots[writeIdx++] = dot;
        const stage = age < 120 ? 0 : age < 240 ? 1 : 2;
        const size = stage === 0 ? 16 : stage === 1 ? 10 : 4;
        const offset = stage === 0 ? 0 : stage === 1 ? 3 : 6;

        const px = dot.x + offset;
        const py = dot.y + offset;
        ctx.fillStyle = dot.color;
        ctx.fillRect(px, py, size, size);
        ctx.strokeStyle = '#1D1B1A';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, size - 1, size - 1);
      }
      dots.length = writeIdx;

      if (dots.length > 0) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const gx = Math.floor(e.clientX / 16) * 16;
      const gy = Math.floor(e.clientY / 16) * 16;
      const key = `${gx},${gy}`;
      if (key === lastKey) return;
      lastKey = key;

      if (dots.length >= 14) {
        dots.shift();
      }
      dots.push({
        x: gx,
        y: gy,
        color: TRAIL_COLORS[colorSeq++ % TRAIL_COLORS.length],
        bornAt: performance.now(),
      });

      if (!rafId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [motionOff]);

  if (motionOff) return null;

  return (
    <canvas
      ref={canvasRef}
      className="cursor-trail-layer"
      aria-hidden="true"
      style={{ width: '100vw', height: '100vh' }}
    />
  );
};
