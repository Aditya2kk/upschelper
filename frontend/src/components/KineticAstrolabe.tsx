import React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface KineticAstrolabeProps {
  /** 'vermilion' default / Aspirant theme, 'gold' Admin theme */
  theme?: 'vermilion' | 'gold';
  /** Compact size for auth pages, larger centerpiece for landing hero */
  size?: 'md' | 'lg';
  captionTop?: string;
  captionBottom?: string;
}

/**
 * Creative 3D mouse-tilting Celestial Knowledge Astrolabe sculpture.
 * Pure visual kinetic art — orbiting rings, glowing satellite nodes,
 * rotating circular motto, morphing central compass emblem, and parallax depth.
 * Contains zero internal dashboard/user-page UI.
 */
export const KineticAstrolabe: React.FC<KineticAstrolabeProps> = ({
  theme = 'vermilion',
  size = 'lg',
  captionTop = 'CIVIL SERVICES',
  captionBottom = 'DAILY CLARITY',
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-160, 160], [14, -14]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [-160, 160], [-14, 14]), {
    stiffness: 180,
    damping: 22,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const isGold = theme === 'gold';
  const primary = isGold ? '#f0c05a' : '#e56348';
  const accent = isGold ? '#ffe39e' : '#f0c05a';
  const dimensionClass =
    size === 'lg'
      ? 'w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] lg:w-[440px] lg:h-[440px]'
      : 'w-[250px] h-[250px] xl:w-[300px] xl:h-[300px]';

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex items-center justify-center select-none"
      style={{ perspective: 1000 }}
    >
      {/* Ambient pulsing halo */}
      <motion.div
        animate={{ scale: [0.94, 1.07, 0.94], opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full blur-3xl pointer-events-none"
        style={{
          background: isGold
            ? 'radial-gradient(circle, rgba(240,192,90,0.42), rgba(176,128,36,0.12) 55%, transparent 75%)'
            : 'radial-gradient(circle, rgba(229,99,72,0.42), rgba(240,192,90,0.16) 55%, transparent 75%)',
        }}
      />

      {/* Interactive 3D-tilting Astrolabe stage */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`relative ${dimensionClass} flex items-center justify-center`}
      >
        {/* Main multi-ring animated SVG astrolabe */}
        <svg viewBox="0 0 420 420" className="w-full h-full overflow-visible" fill="none">
          <defs>
            <linearGradient id={`astro-ring-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={primary} stopOpacity="0.95" />
              <stop offset="50%" stopColor={accent} stopOpacity="0.85" />
              <stop offset="100%" stopColor="#faf8f3" stopOpacity="0.25" />
            </linearGradient>
            <path
              id={`astro-text-circle-${size}-${theme}`}
              d="M 210, 210 m -162, 0 a 162,162 0 1,1 324,0 a 162,162 0 1,1 -324,0"
            />
          </defs>

          {/* Outer slow orbital meridian ring */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '210px', originY: '210px' }}
          >
            <circle
              cx="210"
              cy="210"
              r="196"
              stroke={`url(#astro-ring-${theme})`}
              strokeWidth="1.2"
              strokeDasharray="6 10"
              opacity="0.7"
            />
            <circle cx="210" cy="14" r="5" fill={primary} />
            <circle cx="210" cy="14" r="11" fill={primary} opacity="0.22" />
            <circle cx="210" cy="406" r="3.5" fill={accent} />
          </motion.g>

          {/* Rotating circular editorial typography ring */}
          <motion.g
            animate={{ rotate: -360 }}
            transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '210px', originY: '210px' }}
          >
            <text
              fill="#e6e0d4"
              fillOpacity="0.52"
              fontSize="10.5"
              letterSpacing="5.6"
              fontFamily="JetBrains Mono, monospace"
            >
              <textPath href={`#astro-text-circle-${size}-${theme}`} startOffset="0%">
                UPSC NEWSHUB · KNOWLEDGE · FOCUS · PRECISION · CLARITY ·
              </textPath>
            </text>
          </motion.g>

          {/* Mid-layer elliptical orbital arc 1 */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '210px', originY: '210px' }}
          >
            <ellipse
              cx="210"
              cy="210"
              rx="142"
              ry="78"
              stroke={primary}
              strokeWidth="1.25"
              strokeOpacity="0.55"
              transform="rotate(-24 210 210)"
            />
            <circle cx="342" cy="152" r="4.5" fill={accent} />
          </motion.g>

          {/* Mid-layer elliptical orbital arc 2 (counter-rotating) */}
          <motion.g
            animate={{ rotate: -360 }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '210px', originY: '210px' }}
          >
            <ellipse
              cx="210"
              cy="210"
              rx="142"
              ry="78"
              stroke={accent}
              strokeWidth="1.15"
              strokeOpacity="0.45"
              strokeDasharray="4 6"
              transform="rotate(34 210 210)"
            />
            <circle cx="92" cy="142" r="3.8" fill="#faf8f3" />
          </motion.g>

          {/* Inner compass dial with 24 fine ticks */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '210px', originY: '210px' }}
          >
            <circle
              cx="210"
              cy="210"
              r="104"
              stroke="#faf8f3"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            {Array.from({ length: 24 }).map((_, idx) => {
              const angle = (idx * 360) / 24;
              const isMajor = idx % 6 === 0;
              return (
                <line
                  key={idx}
                  x1="210"
                  y1={isMajor ? '100' : '104'}
                  x2="210"
                  y2={isMajor ? '115' : '111'}
                  stroke={isMajor ? primary : '#e6e0d4'}
                  strokeWidth={isMajor ? '2' : '1'}
                  strokeOpacity={isMajor ? '0.95' : '0.35'}
                  transform={`rotate(${angle} 210 210)`}
                />
              );
            })}
          </motion.g>

          {/* Morphing glowing inner polygon / star */}
          <motion.path
            d="M210 132 L226 194 L288 210 L226 226 L210 288 L194 226 L132 210 L194 194 Z"
            stroke={`url(#astro-ring-${theme})`}
            strokeWidth="1.6"
            fill={primary}
            fillOpacity="0.14"
            animate={{
              scale: [0.95, 1.05, 0.95],
              rotate: [0, 45, 90],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '210px', originY: '210px' }}
          />
        </svg>

        {/* Sculpted center medallion lifted in 3D space */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transform: 'translateZ(48px)' }}
          className="absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#151311]/90 border border-[#f0c05a]/40 shadow-[0_0_45px_-8px_rgba(229,99,72,0.55)] backdrop-blur-md flex flex-col items-center justify-center text-center px-3"
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#f0c05a]">
            {captionTop}
          </span>
          <span className="font-serif font-bold text-xl sm:text-2xl text-[#faf8f3] leading-none my-1">
            UPSC
          </span>
          <span className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-[#cfc7b8]">
            {captionBottom}
          </span>
        </motion.div>

        {/* Floating orbital glass tags (purely abstract brand keywords, zero internal UI) */}
        {size === 'lg' && (
          <>
            <motion.div
              animate={{ y: [0, -9, 0], x: [0, 4, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transform: 'translateZ(65px)' }}
              className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#181614]/90 border border-white/15 backdrop-blur-md shadow-xl absolute -top-2 right-2 font-mono text-[10.5px] tracking-wider uppercase text-[#f0c05a]"
            >
              <span className="w-2 h-2 rounded-full bg-[#e56348] animate-ping" />
              <span>Focused</span>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0], x: [0, -5, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              style={{ transform: 'translateZ(58px)' }}
              className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#181614]/90 border border-white/15 backdrop-blur-md shadow-xl absolute bottom-4 -left-3 font-mono text-[10.5px] tracking-wider uppercase text-[#faf8f3]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#f0c05a]" />
              <span>Verified</span>
            </motion.div>
          </>
        )}
      </motion.div>
    </div>
  );
};
