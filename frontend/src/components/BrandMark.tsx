import React from 'react';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

/**
 * Custom editorial folio monogram replacing generic robot icons.
 * Uses a minimal broadsheet-column crest with a vermilion accent rule.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ variant = 'dark', compact = false }) => {
  const isLight = variant === 'light';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
          isLight
            ? 'bg-[#1E3A8A] border-2 border-[#18181B] text-[#FBFBF8] shadow-[2px_2px_0px_#18181B]'
            : 'bg-[#1f1d1a] border border-[#35322d] text-[#f2efe9]'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
          <rect x="3.5" y="4" width="17" height="16" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3.5 8.5H20.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M7 6.25H13.5" stroke={isLight ? '#EA580C' : '#d95338'} strokeWidth="2" strokeLinecap="round" />
          <path d="M7 12H11.5M7 15H11.5M14 12H17M14 15H17M7 17.5H17" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <span
            className={`font-serif font-bold text-lg tracking-tight block ${
              isLight ? 'text-[#18181B]' : 'text-[#f2efe9]'
            }`}
          >
            UPSC <span className={isLight ? 'text-[#1E3A8A]' : 'text-[#e06d53]'}>NewsHub</span>
          </span>
          <span
            className={`font-mono text-[9.5px] uppercase tracking-[0.18em] block mt-0.5 ${
              isLight ? 'text-[#52525B]' : 'text-[#8c8579]'
            }`}
          >
            Civil Services Desk
          </span>
        </div>
      )}
    </div>
  );
};
