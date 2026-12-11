import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BITMAP_GLYPHS_BOLD, layoutGlyphLines } from './PixelArt';

interface Particle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
}

export const HeroCanvas: React.FC<{
  phrases: string[];
  motionOff: boolean;
}> = React.memo(({ phrases, motionOff }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [phraseIdx, setPhraseIdx] = useState(0);

  const phrasesKey = phrases.join('||');
  const normalizedPhrases = useMemo(() => {
    const src = phrases.length > 0 ? phrases : ['DOS RODRÍGUEZ / GOOD MOOD FOOD'];
    return src.map((p) => {
      const parts = p.split('/').map((s) => s.trim()).filter(Boolean);
      return parts.length >= 2 ? [parts[0], parts.slice(1).join(' ')] : [p, 'EST. 1990'];
    });
  }, [phrasesKey]);

  const safeIdx = phraseIdx % normalizedPhrases.length;

  useEffect(() => {
    if (motionOff || normalizedPhrases.length <= 1) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setPhraseIdx((prev) => (prev + 1) % normalizedPhrases.length);
      }
    }, 5200);
    return () => window.clearInterval(timer);
  }, [motionOff, normalizedPhrases.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!canvas || !frame) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let particles: Particle[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let width = 600;
    let height = 280;
    let animId = 0;
    let isVisible = true;
    let isSettled = false;

    // Offscreen cache for static background + 16px dot grid
    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d', { alpha: false });

    const accentPalette = ['#D4322B', '#E89D3C', '#2BA676', '#1D1B1A'];

    function paintBgCache(dpr: number) {
      if (!bgCtx) return;
      bgCanvas.width = width * dpr;
      bgCanvas.height = height * dpr;
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.fillStyle = '#EFECE4';
      bgCtx.fillRect(0, 0, width, height);
      bgCtx.fillStyle = 'rgba(29, 27, 26, 0.14)';
      for (let gx = 16; gx < width; gx += 16) {
        for (let gy = 16; gy < height; gy += 16) {
          bgCtx.fillRect(gx, gy, 1, 1);
        }
      }
    }

    function buildParticles(idx: number) {
      const lines = normalizedPhrases[idx % normalizedPhrases.length];
      const layout = layoutGlyphLines(lines, BITMAP_GLYPHS_BOLD, 3);
      const padX = 24;
      const padY = 44;
      const availW = Math.max(200, width - padX * 2);
      const availH = Math.max(120, height - padY * 2);

      const cellW = Math.max(
        3,
        Math.floor(Math.min(availW / layout.cols, (availH / layout.rows) * 1.15))
      );
      const cellH = Math.max(3, Math.floor(cellW * 0.85));
      const totalW = layout.cols * cellW;
      const totalH = layout.rows * cellH;
      const offsetX = Math.floor((width - totalW) / 2);
      const offsetY = Math.floor((height - totalH) / 2) + 6;

      particles = layout.cells.map((cell, i) => {
        const tx = offsetX + cell.x * cellW;
        const ty = offsetY + cell.y * cellH;
        const existing = particles[i];
        const isAccent = (cell.x + cell.y) % 9 === 0;
        return {
          x: motionOff ? tx : existing ? existing.x : tx + (Math.random() - 0.5) * 140,
          y: motionOff ? ty : existing ? existing.y : ty + (Math.random() - 0.5) * 100,
          tx,
          ty,
          vx: 0,
          vy: 0,
          w: Math.max(2, cellW - 1),
          h: Math.max(2, cellH - 1),
          color: isAccent ? accentPalette[(cell.x + idx) % 3] : '#1D1B1A',
        };
      });
      isSettled = false;
    }

    function drawFrame() {
      if (!ctx) return;
      ctx.drawImage(bgCanvas, 0, 0, width, height);

      // Group draws by fillStyle to minimize Canvas state switches
      const buckets: Record<string, Particle[]> = {};
      let activeMotion = false;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (motionOff) {
          p.x = p.tx;
          p.y = p.ty;
        } else {
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const repulseR = 46;
            if (distSq < repulseR * repulseR && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const force = (repulseR - dist) / repulseR;
              p.vx += (dx / dist) * force * 3.4;
              p.vy += (dy / dist) * force * 3.4;
            }
          }
          p.vx += (p.tx - p.x) * 0.14;
          p.vy += (p.ty - p.y) * 0.14;
          p.vx *= 0.72;
          p.vy *= 0.72;
          p.x += p.vx;
          p.y += p.vy;

          if (
            Math.abs(p.vx) > 0.06 ||
            Math.abs(p.vy) > 0.06 ||
            Math.abs(p.tx - p.x) > 0.2 ||
            Math.abs(p.ty - p.y) > 0.2
          ) {
            activeMotion = true;
          } else {
            p.x = p.tx;
            p.y = p.ty;
            p.vx = 0;
            p.vy = 0;
          }
        }

        if (!buckets[p.color]) buckets[p.color] = [];
        buckets[p.color].push(p);
      }

      const colors = Object.keys(buckets);
      for (let c = 0; c < colors.length; c++) {
        const color = colors[c];
        const list = buckets[color];
        ctx.fillStyle = color;
        for (let k = 0; k < list.length; k++) {
          const item = list[k];
          ctx.fillRect(Math.round(item.x), Math.round(item.y), item.w, item.h);
        }
      }

      isSettled = motionOff || (!activeMotion && !pointer.active);
    }

    function tick() {
      animId = 0;
      if (!isVisible) return;
      drawFrame();
      if (!isSettled) {
        animId = requestAnimationFrame(tick);
      }
    }

    function wakeUp() {
      isSettled = false;
      if (isVisible && !animId) {
        animId = requestAnimationFrame(tick);
      }
    }

    function resizeCanvas() {
      if (!frame || !canvas || !ctx) return;
      const rect = frame.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(230, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintBgCache(dpr);
      buildParticles(safeIdx);
      drawFrame();
      if (!motionOff) wakeUp();
    }

    resizeCanvas();

    let resizeTimer = 0;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resizeCanvas, 120);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onMove = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
      wakeUp();
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.active = false;
    };

    frame.addEventListener('pointermove', onMove, { passive: true });
    frame.addEventListener('pointerleave', onLeave, { passive: true });

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries[0]?.isIntersecting ?? true;
              isVisible = visible;
              if (visible && !isSettled && !animId) {
                animId = requestAnimationFrame(tick);
              } else if (!visible && animId) {
                cancelAnimationFrame(animId);
                animId = 0;
              }
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(frame);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      observer?.disconnect();
      window.removeEventListener('resize', onResize);
      frame.removeEventListener('pointermove', onMove);
      frame.removeEventListener('pointerleave', onLeave);
    };
  }, [safeIdx, motionOff, normalizedPhrases]);

  return (
    <div className="hero-canvas-frame" ref={frameRef}>
      <div className="hero-canvas-hud">
        <span className="hero-hud-tag red tnum">TOP SIRLOIN · GOOD MOOD FOOD</span>
        <span className="hero-hud-tag tnum">MATRIZ 7X9 · INTERACTÚA CON EL CURSOR</span>
      </div>
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        aria-label="Animación pixel art interactiva Dos Rodríguez y Patio Escobedo"
      />
      <div className="hero-phrase-controls" role="group" aria-label="Frases del lienzo bitmap">
        {normalizedPhrases.map((_, idx) => (
          <button
            key={idx}
            type="button"
            className={`phrase-dot ${safeIdx === idx ? 'active' : ''}`}
            onClick={() => setPhraseIdx(idx)}
          >
            {String(idx + 1).padStart(2, '0')}
          </button>
        ))}
      </div>
    </div>
  );
});
