import { useEffect, useRef } from 'react';

interface Drop {
  x: number;
  y: number;
  length: number;
  speed: number;
  opacity: number;
  thickness: number;
}

export function RainBackdrop({ intensity = 'subtle' }: { intensity?: 'subtle' | 'moderate' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    const dropCount = intensity === 'moderate' ? 95 : 58;
    const drops: Drop[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedDrops = () => {
      drops.length = 0;
      for (let i = 0; i < dropCount; i++) {
        drops.push({
          x: Math.random() * (width + 140),
          y: Math.random() * height,
          length: 14 + Math.random() * 24,
          speed: 3.4 + Math.random() * 4.2,
          opacity: 0.06 + Math.random() * 0.16,
          thickness: Math.random() > 0.78 ? 1.25 : 0.85,
        });
      }
    };

    resize();
    seedDrops();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';

      for (const drop of drops) {
        const dx = -drop.length * 0.2;
        const dy = drop.length;

        ctx.beginPath();
        ctx.strokeStyle = `rgba(244, 244, 245, ${drop.opacity * 0.72})`;
        ctx.lineWidth = drop.thickness;
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + dx, drop.y + dy);
        ctx.stroke();

        drop.x -= drop.speed * 0.22;
        drop.y += drop.speed;

        if (drop.y > height + 30 || drop.x < -30) {
          drop.y = -30 - Math.random() * 60;
          drop.x = Math.random() * (width + 180);
        }
      }

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
