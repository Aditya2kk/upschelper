import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, RefreshCw } from 'lucide-react';

interface FolioCard {
  id: string;
  edition: string;
  kicker: string;
  quote: string;
  subline: string;
  bg: string;
  text: string;
  muted: string;
  accentBg: string;
  accentText: string;
  border: string;
}

const FOLIO_CARDS: FolioCard[] = [
  {
    id: 'discipline',
    edition: 'FOLIO 01 / 04',
    kicker: 'THE DAILY HABIT',
    quote: 'Discipline beats intensity every single morning.',
    subline: 'Built around the quiet consistency that defines Civil Services preparation.',
    bg: 'bg-[#1E3A8A]',
    text: 'text-[#FBFBF8]',
    muted: 'text-[#BFDBFE]',
    accentBg: 'bg-[#EA580C]',
    accentText: 'text-white',
    border: 'border-[#18181B]',
  },
  {
    id: 'clarity',
    edition: 'FOLIO 02 / 04',
    kicker: 'ZERO CLUTTER',
    quote: 'Read with clarity, never inside a noisy feed.',
    subline: 'No algorithmic distractions, no cluttered social chatter — just calm focus.',
    bg: 'bg-[#FFFFFF]',
    text: 'text-[#18181B]',
    muted: 'text-[#52525B]',
    accentBg: 'bg-[#1E3A8A]',
    accentText: 'text-white',
    border: 'border-[#18181B]',
  },
  {
    id: 'craft',
    edition: 'FOLIO 03 / 04',
    kicker: 'PURPOSE BUILT',
    quote: 'A private study desk designed for aspirants.',
    subline: 'Every tool and resource stays neatly organized inside your personal account.',
    bg: 'bg-[#EA580C]',
    text: 'text-[#FFFBEB]',
    muted: 'text-[#FFEDD5]',
    accentBg: 'bg-[#18181B]',
    accentText: 'text-[#FBFBF8]',
    border: 'border-[#18181B]',
  },
  {
    id: 'sanctuary',
    edition: 'FOLIO 04 / 04',
    kicker: 'YOUR SPACE',
    quote: 'Sign in once. Leave every distraction outside.',
    subline: 'Protected behind authenticated access so your journey stays strictly yours.',
    bg: 'bg-[#14532D]',
    text: 'text-[#F7FEE7]',
    muted: 'text-[#BBF7D0]',
    accentBg: 'bg-[#F59E0B]',
    accentText: 'text-[#18181B]',
    border: 'border-[#18181B]',
  },
];

/**
 * Interactive Physical Stacked Folio Deck.
 * Users can click the deck (or click Shuffle) to physically toss the top journal card
 * to the back of the stack with tactile spring physics.
 */
export const InteractiveFolioDeck: React.FC = () => {
  const [cards, setCards] = useState<FolioCard[]>(FOLIO_CARDS);
  const [isHovered, setIsHovered] = useState(false);

  const cycleNext = () => {
    setCards((prev) => {
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  };

  useEffect(() => {
    if (isHovered) return;
    const id = setInterval(cycleNext, 4200);
    return () => clearInterval(id);
  }, [isHovered]);

  return (
    <div
      className="relative w-full max-w-[390px] mx-auto select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Tactile stacked deck stage */}
      <div className="relative h-[360px] sm:h-[385px] w-full cursor-pointer" onClick={cycleNext}>
        <AnimatePresence initial={false} mode="popLayout">
          {cards.map((card, index) => {
            const isTop = index === 0;
            const offsetY = index * 12;
            const offsetX = index * 8;
            const rotate = isHovered
              ? (index - 1) * 3.5
              : index === 0
              ? 0
              : index === 1
              ? 2.2
              : index === 2
              ? -2.0
              : 3.4;
            const scale = 1 - index * 0.045;

            return (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, x: 90, rotate: 10, scale: 0.92 }}
                animate={{
                  opacity: index > 3 ? 0 : 1 - index * 0.08,
                  x: offsetX,
                  y: offsetY,
                  rotate,
                  scale,
                  zIndex: cards.length - index,
                }}
                exit={{
                  opacity: 0,
                  x: -160,
                  y: -25,
                  rotate: -14,
                  scale: 0.9,
                  transition: { duration: 0.34, ease: [0.32, 0.72, 0, 1] },
                }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 26,
                }}
                whileHover={isTop ? { y: -6, rotate: -1 } : undefined}
                whileTap={isTop ? { scale: 0.98 } : undefined}
                style={{
                  boxShadow: isTop
                    ? '10px 10px 0px #18181B'
                    : '6px 6px 0px rgba(24, 24, 27, 0.25)',
                }}
                className={`absolute inset-x-0 top-0 h-[330px] sm:h-[350px] rounded-2xl border-2 ${card.border} ${card.bg} ${card.text} p-6 sm:p-7 flex flex-col justify-between overflow-hidden`}
              >
                {/* Decorative corner fold notch */}
                <div
                  className="absolute top-0 right-0 w-10 h-10 border-l-2 border-b-2 border-[#18181B]/25 bg-black/10 rounded-bl-xl"
                  aria-hidden="true"
                />

                {/* Top Edition Tag */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-md font-mono text-[10px] font-bold uppercase tracking-[0.16em] ${card.accentBg} ${card.accentText}`}
                  >
                    {card.kicker}
                  </span>
                  <span className={`font-mono text-[11px] font-semibold pr-6 ${card.muted}`}>
                    {card.edition}
                  </span>
                </div>

                {/* Editorial Statement */}
                <div className="space-y-3 my-auto">
                  <h3 className="font-serif font-bold text-2xl sm:text-[1.72rem] leading-[1.18] tracking-tight">
                    &ldquo;{card.quote}&rdquo;
                  </h3>
                  <p className={`text-xs sm:text-sm leading-relaxed ${card.muted}`}>
                    {card.subline}
                  </p>
                </div>

                {/* Card Footer Rule */}
                <div className="pt-4 border-t border-current/15 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider">
                  <span className={card.muted}>UPSC NewsHub Journal</span>
                  <span className="inline-flex items-center gap-1 font-bold">
                    <span>Click to flip</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Interactive Deck Controls */}
      <div className="mt-4 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          {FOLIO_CARDS.map((c) => {
            const active = cards[0].id === c.id;
            return (
              <span
                key={c.id}
                className={`h-2 rounded-full transition-all duration-300 ${
                  active ? 'w-7 bg-[#18181B]' : 'w-2 bg-[#18181B]/25'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={cycleNext}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border-2 border-[#18181B] text-[#18181B] font-mono text-[11px] font-bold shadow-[3px_3px_0px_#18181B] hover:-translate-y-0.5 active:translate-y-0 transition-transform"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Next Folio</span>
        </button>
      </div>
    </div>
  );
};
