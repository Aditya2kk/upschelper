import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface AnimatedPageTurnerProps {
  /** 'cobalt' for Aspirant portal, 'forest' for Admin console */
  accent?: 'cobalt' | 'forest';
  badgeText?: string;
}

/**
 * Bespoke 3D Book Page-Turner & Fountain-Pen Ink Signature Animation.
 * Physical hardcover book whose pages visibly turn in 3D space while
 * crisp ruled lines and highlight strokes animate onto the open spread.
 */
export const AnimatedPageTurner: React.FC<AnimatedPageTurnerProps> = ({
  accent = 'cobalt',
  badgeText = 'ASPIRANT DESK',
}) => {
  const [turnTick, setTurnTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTurnTick((prev) => prev + 1);
    }, 3400);
    return () => clearInterval(id);
  }, []);

  const coverColor = accent === 'forest' ? '#14532D' : '#1E3A8A';
  const highlightColor = accent === 'forest' ? '#F59E0B' : '#EA580C';

  return (
    <div className="relative w-full max-w-[340px] mx-auto py-4 select-none">
      {/* Floating architectural tag */}
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#18181B] mb-5"
      >
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: highlightColor }}
        />
        <span>{badgeText}</span>
      </motion.div>

      {/* 3D Open Hardcover Book Stage */}
      <div className="relative h-[220px] w-full flex items-center justify-center" style={{ perspective: 1100 }}>
        {/* Hardcover Book Base */}
        <div
          className="relative w-[300px] h-[196px] rounded-xl border-2 border-[#18181B] p-2.5 flex gap-0.5 transition-colors duration-500"
          style={{
            backgroundColor: coverColor,
            boxShadow: '9px 9px 0px #18181B',
          }}
        >
          {/* Left Page (Static spread with animated highlighter stroke) */}
          <div className="w-1/2 h-full bg-[#FBFBF8] rounded-l-md border border-[#18181B]/25 p-3.5 flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-2">
              <div className="w-10 h-1.5 rounded-full bg-[#18181B]/80" />
              <div className="w-full h-1.5 rounded-full bg-[#18181B]/15" />
              <div className="relative h-2.5 flex items-center">
                <motion.div
                  key={`hl-${turnTick}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.75, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={{ originX: 0, backgroundColor: highlightColor }}
                  className="absolute inset-y-0 left-0 w-4/5 rounded-sm opacity-35"
                />
                <div className="relative w-4/5 h-1.5 rounded-full bg-[#18181B]/55" />
              </div>
              <div className="w-11/12 h-1.5 rounded-full bg-[#18181B]/15" />
              <div className="w-3/4 h-1.5 rounded-full bg-[#18181B]/15" />
            </div>

            {/* Fountain-pen ink curve drawing on left page */}
            <svg viewBox="0 0 110 34" className="w-full h-8" fill="none">
              <motion.path
                key={`sig-${turnTick}`}
                d="M 4 24 C 22 6, 34 30, 52 16 C 68 4, 82 28, 104 12"
                stroke={coverColor}
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
              />
            </svg>
          </div>

          {/* Center Spine Crease */}
          <div className="w-1 h-full bg-[#18181B]/25 rounded-full shrink-0" />

          {/* Right Page Base */}
          <div className="w-1/2 h-full bg-[#F5F2EA] rounded-r-md border border-[#18181B]/25 p-3.5 flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-2">
              <div
                className="w-12 h-2 rounded-sm"
                style={{ backgroundColor: highlightColor }}
              />
              <div className="w-full h-1.5 rounded-full bg-[#18181B]/18" />
              <div className="w-5/6 h-1.5 rounded-full bg-[#18181B]/18" />
              <div className="w-full h-1.5 rounded-full bg-[#18181B]/18" />
              <div className="w-2/3 h-1.5 rounded-full bg-[#18181B]/18" />
            </div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] font-bold text-[#18181B]/45">
                PG. {String((turnTick % 9) + 1).padStart(2, '0')}
              </span>
              <span className="w-4 h-4 rounded-full border border-[#18181B]/30 flex items-center justify-center font-mono text-[8px] font-bold text-[#18181B]/60">
                ✓
              </span>
            </div>
          </div>

          {/* 3D Turning Page Leaf */}
          <motion.div
            key={`leaf-${turnTick}`}
            initial={{ rotateY: 0, opacity: 1 }}
            animate={{ rotateY: -178, opacity: [1, 1, 0.92, 0] }}
            transition={{ duration: 1.35, ease: [0.64, 0.04, 0.35, 1] }}
            style={{
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
            }}
            className="absolute top-2.5 bottom-2.5 right-2.5 w-[calc(50%-12px)] bg-white rounded-r-md border border-[#18181B]/30 shadow-md p-3.5 pointer-events-none"
          >
            <div className="space-y-2">
              <div className="w-9 h-1.5 rounded-full bg-[#18181B]/60" />
              <div className="w-full h-1.5 rounded-full bg-[#18181B]/15" />
              <div className="w-4/5 h-1.5 rounded-full bg-[#18181B]/15" />
              <div className="w-11/12 h-1.5 rounded-full bg-[#18181B]/15" />
            </div>
          </motion.div>

          {/* Hanging Silk Bookmark Ribbon */}
          <motion.div
            animate={{ rotate: [-2.5, 2.5, -2.5] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              transformOrigin: 'top center',
              backgroundColor: highlightColor,
            }}
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-4 h-10 border-2 border-[#18181B] rounded-b-sm"
          />
        </div>
      </div>
    </div>
  );
};
