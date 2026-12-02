import React, { useEffect, useRef } from 'react';
import { Player } from '../utils/gameLogic';
import { BOARD_THEMES, BoardThemeId } from '../utils/themes';

interface VictoryConfettiProps {
  winner: Player | null;
  themeId?: BoardThemeId;
  delayMs?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  height: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  wobblePhase: number;
  wobbleSpeed: number;
  opacity: number;
}

export const VictoryConfetti: React.FC<VictoryConfettiProps> = ({
  winner,
  themeId = 'classic',
  delayMs = 150,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!winner) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId = 0;
    let startTimerId = 0;
    let cancelled = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const theme = BOARD_THEMES[themeId];
    const palette = winner === 1 ? theme.confettiP1 : theme.confettiP2;

    const createBurst = (): Particle[] => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const count = w < 640 ? 64 : 96;
      const particles: Particle[] = [];

      // Burst from two upper-center points framing the board
      const origins = [
        { x: w * 0.36, y: h * 0.34 },
        { x: w * 0.64, y: h * 0.34 },
      ];

      for (let i = 0; i < count; i++) {
        const origin = origins[i % 2];
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
        const speed = 5.5 + Math.random() * 9.5;
        particles.push({
          x: origin.x + (Math.random() - 0.5) * 40,
          y: origin.y + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          size: 6 + Math.random() * 6,
          height: 4 + Math.random() * 5,
          color: palette[i % palette.length],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.24,
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.08 + Math.random() * 0.08,
          opacity: 1,
        });
      }
      return particles;
    };

    startTimerId = window.setTimeout(() => {
      if (cancelled) return;
      const particles = createBurst();
      let startTime = performance.now();
      let prevTime = startTime;

      const tick = (now: number) => {
        if (cancelled) return;
        const dt = Math.min((now - prevTime) / 16.67, 2.5);
        prevTime = now;
        const elapsed = now - startTime;

        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        let alive = false;
        const fadeStart = 1800;
        const maxDuration = 2800;

        for (const p of particles) {
          p.vy += 0.28 * dt; // Gravity
          p.vx *= Math.pow(0.985, dt); // Air drag
          p.vy *= Math.pow(0.99, dt);
          p.x += p.vx * dt + Math.sin(p.wobblePhase) * 0.75 * dt;
          p.y += p.vy * dt;
          p.rotation += p.rotationSpeed * dt;
          p.wobblePhase += p.wobbleSpeed * dt;

          if (elapsed > fadeStart) {
            p.opacity = Math.max(0, 1 - (elapsed - fadeStart) / (maxDuration - fadeStart));
          }

          if (p.opacity > 0.01 && p.y < window.innerHeight + 40) {
            alive = true;
            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            // Simulate paper flutter by scaling Y with cosine of wobble
            ctx.scale(1, Math.cos(p.wobblePhase) * 0.8 + 0.2);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.height / 2, p.size, p.height);
            ctx.restore();
          }
        }

        if (alive && elapsed < maxDuration) {
          animFrameId = window.requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
      };

      animFrameId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimerId);
      window.cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [winner, delayMs]);

  if (!winner) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-40 pointer-events-none"
      aria-hidden="true"
    />
  );
};
