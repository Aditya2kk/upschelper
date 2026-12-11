import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface CreativeMotionCanvasProps {
  /** 'vermilion' for default / Aspirant theme, 'gold' for Admin theme */
  theme?: 'vermilion' | 'gold';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  tone: 'primary' | 'gold' | 'ivory';
  pulseOffset: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

/**
 * Interactive 60fps HTML5 Canvas + Morphing Warm Aurora Backdrop.
 * Renders a living constellation network of warm crimson, molten gold, and ivory nodes
 * connected by luminous silk threads that magnetically attract and ripple around the cursor.
 */
export const CreativeMotionCanvas: React.FC<CreativeMotionCanvasProps> = ({
  theme = 'vermilion',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    const ripples: Ripple[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = Math.min(82, Math.max(38, Math.floor((width * height) / 17500)));
    const tones: Particle['tone'][] = ['primary', 'gold', 'ivory'];
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      radius: 1.4 + Math.random() * 2.2,
      alpha: 0.45 + Math.random() * 0.45,
      tone: tones[i % tones.length],
      pulseOffset: Math.random() * Math.PI * 2,
    }));

    const onMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const onClick = (e: MouseEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 190,
        alpha: 0.55,
      });
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave, { passive: true });
    window.addEventListener('click', onClick, { passive: true });

    let frame = 0;

    const draw = () => {
      frame += 0.02;
      ctx.clearRect(0, 0, width, height);

      const isGold = themeRef.current === 'gold';
      const primaryRgb = isGold ? '240, 192, 90' : '229, 102, 72';
      const secondaryRgb = isGold ? '255, 224, 140' : '240, 192, 90';
      const linkDist = width < 640 ? 115 : 150;
      const mouseDist = 185;

      // Update & draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;

          // Subtle cursor magnetic swirl
          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < mouseDist * mouseDist && distSq > 4) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / mouseDist) * 0.028;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          // Gentle velocity damping so motion stays silk-smooth
          p.vx *= 0.992;
          p.vy *= 0.992;

          // Keep a minimum ambient drift
          const speed = Math.hypot(p.vx, p.vy);
          if (speed < 0.18) {
            p.vx += (Math.random() - 0.5) * 0.08;
            p.vy += (Math.random() - 0.5) * 0.08;
          } else if (speed > 1.5) {
            p.vx = (p.vx / speed) * 1.5;
            p.vy = (p.vy / speed) * 1.5;
          }

          // Soft wrap around viewport edges
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;
        }

        // Draw connecting silk threads between nearby nodes
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const opacity = (1 - dist / linkDist) * 0.28;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle =
              p.tone === 'primary' || q.tone === 'primary'
                ? `rgba(${primaryRgb}, ${opacity})`
                : `rgba(${secondaryRgb}, ${opacity * 0.85})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Draw luminous threads toward the user's cursor
        if (pointer.active) {
          const mdx = p.x - pointer.x;
          const mdy = p.y - pointer.y;
          const mDist = Math.hypot(mdx, mdy);
          if (mDist < mouseDist) {
            const opacity = (1 - mDist / mouseDist) * 0.52;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${primaryRgb}, ${opacity})`;
            ctx.lineWidth = 1.05;
            ctx.stroke();
          }
        }

        // Draw glowing node
        const pulse = 0.78 + 0.22 * Math.sin(frame * 1.6 + p.pulseOffset);
        const rgb =
          p.tone === 'primary'
            ? primaryRgb
            : p.tone === 'gold'
            ? secondaryRgb
            : '247, 244, 237';

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${p.alpha * pulse})`;
        ctx.fill();
      }

      // Click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 4.2;
        r.alpha *= 0.95;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${primaryRgb}, ${r.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        if (r.radius >= r.maxRadius || r.alpha < 0.02) {
          ripples.splice(i, 1);
        }
      }

      // Soft radial glow around pointer
      if (pointer.active) {
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          170
        );
        grad.addColorStop(0, `rgba(${primaryRgb}, 0.14)`);
        grad.addColorStop(0.5, `rgba(${secondaryRgb}, 0.05)`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 170, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('click', onClick);
    };
  }, []);

  const isGold = theme === 'gold';

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Morphing warm aurora waves behind the constellation */}
      <motion.div
        animate={{
          x: [0, 80, -40, 0],
          y: [0, -60, 45, 0],
          scale: [1, 1.18, 0.92, 1],
          rotate: [0, 18, -12, 0],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 -right-32 w-[620px] h-[620px] rounded-full blur-[110px] opacity-45"
        style={{
          background: isGold
            ? 'radial-gradient(circle, rgba(240,192,90,0.48) 0%, rgba(176,128,36,0.16) 50%, transparent 72%)'
            : 'radial-gradient(circle, rgba(224,90,58,0.46) 0%, rgba(240,192,90,0.18) 50%, transparent 72%)',
        }}
      />

      <motion.div
        animate={{
          x: [0, -70, 50, 0],
          y: [0, 55, -50, 0],
          scale: [1, 0.9, 1.15, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-48 -left-32 w-[640px] h-[640px] rounded-full blur-[120px] opacity-40"
        style={{
          background: isGold
            ? 'radial-gradient(circle, rgba(204,152,51,0.34) 0%, rgba(27,77,62,0.18) 55%, transparent 74%)'
            : 'radial-gradient(circle, rgba(27,77,62,0.38) 0%, rgba(240,192,90,0.16) 55%, transparent 74%)',
        }}
      />

      <motion.div
        animate={{
          x: [-30, 40, -30],
          y: [20, -35, 20],
          opacity: [0.18, 0.34, 0.18],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/3 left-1/3 w-[440px] h-[440px] rounded-full blur-[100px]"
        style={{
          background:
            'radial-gradient(circle, rgba(240,192,90,0.28) 0%, transparent 70%)',
        }}
      />

      {/* Subtle architectural meridian grid */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(247,244,237,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(247,244,237,0.08) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 82%)',
        }}
      />

      {/* Live interactive constellation canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
