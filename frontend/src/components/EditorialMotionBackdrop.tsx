import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface EditorialMotionBackdropProps {
  /** 'cobalt' for default / Aspirant theme, 'forest' for Admin console */
  accent?: 'cobalt' | 'forest';
}

interface StampMark {
  id: number;
  x: number;
  y: number;
}

/**
 * Daylight Swiss-Editorial & Printmaker Animated Backdrop.
 * Uses ruled notebook margin lines, smoothly drawing fountain-pen ink curves,
 * cursor-parallax geometric paper bookmarks, and interactive print registration stamps on click.
 * Zero dark-mode glow blobs, zero particle constellations.
 */
export const EditorialMotionBackdrop: React.FC<EditorialMotionBackdropProps> = ({
  accent = 'cobalt',
}) => {
  const [stamps, setStamps] = useState<StampMark[]>([]);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 24 });

  const driftX1 = useTransform(smoothX, [-1, 1], [-18, 18]);
  const driftY1 = useTransform(smoothY, [-1, 1], [-14, 14]);
  const driftX2 = useTransform(smoothX, [-1, 1], [22, -22]);
  const driftY2 = useTransform(smoothY, [-1, 1], [16, -16]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerX.set(nx);
      pointerY.set(ny);
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, form, label')) return;
      const id = Date.now() + Math.random();
      setStamps((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setStamps((prev) => prev.filter((s) => s.id !== id));
      }, 900);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('click', onClick);
    };
  }, [pointerX, pointerY]);

  const primaryStroke = accent === 'forest' ? '#14532D' : '#1E3A8A';
  const secondaryStroke = accent === 'forest' ? '#B45309' : '#EA580C';

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Subtle architectural ruled editorial paper lines */}
      <div
        className="absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, rgba(24, 24, 27, 0.04) 1px, transparent 1px)',
          backgroundSize: '100% 36px',
        }}
      />

      {/* Classic vertical margin rule on desktop */}
      <div className="hidden xl:block absolute top-0 bottom-0 left-12 w-px bg-[#EA580C]/20" />
      <div className="hidden xl:block absolute top-0 bottom-0 right-12 w-px bg-[#18181B]/10" />

      {/* Top-right animated fountain-pen ink sweep */}
      <motion.svg
        style={{ x: driftX1, y: driftY1 }}
        className="absolute -top-10 -right-12 w-[520px] h-[340px] opacity-[0.22]"
        viewBox="0 0 520 340"
        fill="none"
      >
        <motion.path
          d="M 20 80 C 130 20, 220 190, 340 110 C 415 60, 465 110, 510 55"
          stroke={primaryStroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M 55 155 C 180 95, 250 250, 385 165 C 445 128, 480 155, 515 125"
          stroke={secondaryStroke}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeDasharray="8 8"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.svg>

      {/* Bottom-left crisp Swiss folded-corner paper & ruler accent */}
      <motion.div
        style={{ x: driftX2, y: driftY2 }}
        className="hidden lg:block absolute bottom-10 left-16 opacity-[0.35]"
      >
        <motion.svg
          width="160"
          height="160"
          viewBox="0 0 160 160"
          fill="none"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect
            x="16"
            y="16"
            width="110"
            height="128"
            rx="4"
            stroke="#18181B"
            strokeWidth="1.5"
            fill="#F2EFE8"
          />
          <path d="M 96 16 L 126 46 L 96 46 Z" fill={secondaryStroke} fillOpacity="0.85" />
          <line x1="34" y1="68" x2="106" y2="68" stroke={primaryStroke} strokeWidth="2" />
          <line x1="34" y1="84" x2="94" y2="84" stroke="#18181B" strokeOpacity="0.4" strokeWidth="1.5" />
          <line x1="34" y1="98" x2="100" y2="98" stroke="#18181B" strokeOpacity="0.4" strokeWidth="1.5" />
          <line x1="34" y1="112" x2="78" y2="112" stroke="#18181B" strokeOpacity="0.4" strokeWidth="1.5" />
        </motion.svg>
      </motion.div>

      {/* Subtle floating printmaker crop marks in corners */}
      <svg
        className="hidden md:block absolute top-24 left-8 w-8 h-8 text-[#18181B]/25"
        viewBox="0 0 32 32"
        fill="none"
      >
        <path d="M16 2V30M2 16H30" stroke="currentColor" strokeWidth="1" />
        <circle cx="16" cy="16" r="6" stroke="currentColor" strokeWidth="1" />
      </svg>

      <svg
        className="hidden md:block absolute bottom-12 right-10 w-8 h-8 text-[#18181B]/25"
        viewBox="0 0 32 32"
        fill="none"
      >
        <path d="M16 2V30M2 16H30" stroke="currentColor" strokeWidth="1" />
        <circle cx="16" cy="16" r="6" stroke="currentColor" strokeWidth="1" />
      </svg>

      {/* Click-to-stamp crisp press registration mark */}
      <AnimatePresence>
        {stamps.map((stamp) => (
          <motion.div
            key={stamp.id}
            initial={{ opacity: 0.75, scale: 0.35, rotate: -18 }}
            animate={{ opacity: 0, scale: 1.55, rotate: 12 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{ left: stamp.x - 28, top: stamp.y - 28 }}
            className="fixed w-14 h-14 pointer-events-none"
          >
            <svg viewBox="0 0 56 56" className="w-full h-full" fill="none">
              <circle cx="28" cy="28" r="18" stroke={primaryStroke} strokeWidth="1.4" />
              <path d="M28 4V52M4 28H52" stroke={secondaryStroke} strokeWidth="1.2" />
              <circle cx="28" cy="28" r="4" fill={primaryStroke} />
            </svg>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
