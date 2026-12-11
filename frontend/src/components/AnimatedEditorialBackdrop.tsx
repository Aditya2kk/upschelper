import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface AnimatedEditorialBackdropProps {
  /** 'vermilion' for Aspirant / default editorial theme, 'brass' for Admin portal */
  accent?: 'vermilion' | 'brass';
}

/**
 * Interactive kinetic editorial background for Landing, About, Login, and Register.
 * Combines an architectural broadsheet grid, animated drawing SVG meridian rings,
 * gently drifting warm ink ribbons, and a spring-smoothed cursor spotlight.
 */
export const AnimatedEditorialBackdrop: React.FC<AnimatedEditorialBackdropProps> = ({
  accent = 'vermilion',
}) => {
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 24, mass: 0.6 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX - 260);
      mouseY.set(e.clientY - 260);
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [mouseX, mouseY]);

  const primaryStroke = accent === 'brass' ? '#a17422' : '#b83b24';
  const secondaryStroke = accent === 'brass' ? '#141311' : '#1b4d3e';
  const spotlightGradient =
    accent === 'brass'
      ? 'radial-gradient(circle, rgba(204,152,51,0.16) 0%, rgba(204,152,51,0.04) 45%, transparent 72%)'
      : 'radial-gradient(circle, rgba(184,59,36,0.13) 0%, rgba(204,152,51,0.06) 45%, transparent 72%)';

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Subtle architectural broadsheet grid */}
      <div
        className="absolute inset-0 opacity-[0.42]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(20,19,17,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,19,17,0.045) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Spring-smoothed cursor warm highlight */}
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          background: spotlightGradient,
        }}
        className="hidden md:block absolute w-[520px] h-[520px] rounded-full will-change-transform"
      />

      {/* Slowly drifting warm archival wash blobs (subtle, sunlit paper feel, not neon) */}
      <motion.div
        animate={{
          x: [0, 36, -18, 0],
          y: [0, -28, 20, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 -right-24 w-[520px] h-[520px] rounded-full blur-3xl opacity-55"
        style={{
          background:
            accent === 'brass'
              ? 'radial-gradient(circle, rgba(204,152,51,0.22), transparent 70%)'
              : 'radial-gradient(circle, rgba(184,59,36,0.16), transparent 70%)',
        }}
      />

      <motion.div
        animate={{
          x: [0, -32, 24, 0],
          y: [0, 24, -22, 0],
          scale: [1, 0.94, 1.07, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-40 -left-24 w-[540px] h-[540px] rounded-full blur-3xl opacity-50"
        style={{
          background: 'radial-gradient(circle, rgba(27,77,62,0.15), transparent 70%)',
        }}
      />

      {/* Animated SVG Editorial Cartography & Orbital Rings */}
      <svg
        className="absolute top-0 right-0 w-[680px] h-[680px] opacity-[0.22] -translate-y-1/4 translate-x-1/4"
        viewBox="0 0 600 600"
        fill="none"
      >
        <motion.circle
          cx="300"
          cy="300"
          r="240"
          stroke={primaryStroke}
          strokeWidth="1"
          strokeDasharray="6 10"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '300px', originY: '300px' }}
        />
        <motion.circle
          cx="300"
          cy="300"
          r="175"
          stroke={secondaryStroke}
          strokeWidth="1"
          strokeDasharray="2 8"
          animate={{ rotate: -360 }}
          transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '300px', originY: '300px' }}
        />
        <motion.path
          d="M 40 300 Q 170 150, 300 300 T 560 300"
          stroke={primaryStroke}
          strokeWidth="1.2"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 0.85 }}
          transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.circle
          cx="300"
          cy="60"
          r="4.5"
          fill={primaryStroke}
          animate={{ rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '300px', originY: '300px' }}
        />
      </svg>

      {/* Bottom-left fine vector drafting arc */}
      <svg
        className="hidden lg:block absolute bottom-0 left-0 w-[440px] h-[440px] opacity-[0.18] translate-y-1/3 -translate-x-1/4"
        viewBox="0 0 400 400"
        fill="none"
      >
        <motion.circle
          cx="200"
          cy="200"
          r="165"
          stroke={secondaryStroke}
          strokeWidth="1"
          strokeDasharray="4 8"
          animate={{ rotate: -360 }}
          transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '200px', originY: '200px' }}
        />
        <motion.circle
          cx="200"
          cy="200"
          r="110"
          stroke={primaryStroke}
          strokeWidth="1"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: 'easeOut' }}
        />
      </svg>
    </div>
  );
};
