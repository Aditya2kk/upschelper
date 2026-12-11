import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  Compass,
  Lock,
  LogIn,
} from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { BrandMark } from '../components/BrandMark';
import { EditorialMotionBackdrop } from '../components/EditorialMotionBackdrop';
import { InteractiveFolioDeck } from '../components/InteractiveFolioDeck';
import { useAuthStore } from '../store/authStore';

const TICKER_ITEMS = [
  'UPSC CIVIL SERVICES',
  'QUIET DAILY DISCIPLINE',
  'CLUTTER-FREE READING',
  'PRIVATE MEMBER DESK',
  'DESIGNED FOR FOCUS',
];

const STORY_CARDS = [
  {
    number: '01',
    icon: Compass,
    tag: 'CLARITY',
    title: 'Calm by design, never loud.',
    body: 'Most preparation platforms overwhelm you with feeds and pop-ups. UPSC NewsHub is crafted like a clean reading desk so your attention stays on what matters.',
    accent: 'bg-[#1E3A8A] text-white',
  },
  {
    number: '02',
    icon: BookMarked,
    tag: 'DISCIPLINE',
    title: 'Everything organized behind one door.',
    body: 'No distractions on the surface. Sign in to unlock your structured workspace built exclusively for serious Civil Services preparation.',
    accent: 'bg-[#EA580C] text-white',
  },
  {
    number: '03',
    icon: Lock,
    tag: 'PRIVACY',
    title: 'Strictly your personal space.',
    body: 'Every session is authenticated and private to your account — keeping your preparation material, notes, and reading rhythm safe inside.',
    accent: 'bg-[#14532D] text-white',
  },
];

const lineReveal = {
  hidden: { y: '105%', opacity: 0 },
  visible: (i: number) => ({
    y: '0%',
    opacity: 1,
    transition: { duration: 0.65, delay: 0.09 * i, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export const LandingPage: React.FC = () => {
  const { isAuthenticated, sessionVerified } = useAuthStore();
  const canEnterWorkspace = isAuthenticated && sessionVerified;

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 150, damping: 24 });

  return (
    <div className="min-h-screen bg-[#FBFBF8] text-[#18181B] flex flex-col relative selection:bg-[#1E3A8A] selection:text-white">
      <EditorialMotionBackdrop accent="cobalt" />

      {/* Crisp terracotta reading progress rule */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#EA580C] origin-left z-[60] pointer-events-none"
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <main className="flex-1">
          {/* ================= DAYLIGHT TACTILE HERO ================= */}
          <section className="relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-20 lg:pt-20 lg:pb-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
                {/* Left 7 cols */}
                <div className="lg:col-span-7 space-y-7">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-md bg-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#18181B]"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#EA580C]" />
                    <span>UPSC Civil Services Portal</span>
                  </motion.div>

                  <h1 className="font-serif font-bold text-4xl sm:text-5xl lg:text-[3.95rem] leading-[1.07] tracking-[-0.02em] text-[#18181B]">
                    <span className="block overflow-hidden pb-1">
                      <motion.span
                        className="block"
                        custom={0}
                        variants={lineReveal}
                        initial="hidden"
                        animate="visible"
                      >
                        A quiet desk for
                      </motion.span>
                    </span>
                    <span className="block overflow-hidden pb-1">
                      <motion.span
                        className="block"
                        custom={1}
                        variants={lineReveal}
                        initial="hidden"
                        animate="visible"
                      >
                        aspirants who{' '}
                        <span className="relative inline-block italic text-[#1E3A8A]">
                          {/* Animated saffron highlighter brush sweep */}
                          <motion.span
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 0.7, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            style={{ originX: 0 }}
                            className="absolute left-0 right-0 bottom-1 h-3.5 sm:h-4 bg-[#FED7AA] -z-10 rounded-sm"
                            aria-hidden="true"
                          />
                          prepare deeply.
                        </span>
                      </motion.span>
                    </span>
                  </h1>

                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.25 }}
                    className="text-base sm:text-lg text-[#3F3F46] leading-relaxed max-w-xl"
                  >
                    UPSC NewsHub is a private, distraction-free study platform built for India&apos;s
                    Civil Services journey. Sign in to step inside your dedicated workspace.
                  </motion.p>

                  {/* Crisp Swiss-Editorial Tactile Action Buttons */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.34 }}
                    className="flex flex-wrap items-center gap-4 pt-1"
                  >
                    <Link
                      to="/login"
                      className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#1E3A8A] hover:bg-[#172E6E] text-white font-bold text-sm border-2 border-[#18181B] shadow-[5px_5px_0px_#18181B] hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#18181B] transition-all"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Login to Workspace</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>

                    <Link
                      to={canEnterWorkspace ? '/dashboard' : '/register'}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F2EFE8] text-[#18181B] font-bold text-sm border-2 border-[#18181B] shadow-[5px_5px_0px_#18181B] hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#18181B] transition-all"
                    >
                      <span>{canEnterWorkspace ? 'Open Dashboard' : 'Create Free Account'}</span>
                    </Link>

                    <Link
                      to="/about"
                      className="inline-flex items-center gap-1 px-2 py-2 text-sm font-bold text-[#1E3A8A] hover:text-[#EA580C] underline underline-offset-4 transition-colors"
                    >
                      <span>About us</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.75, duration: 0.5 }}
                    className="font-mono text-[11px] text-[#71717A] pt-2"
                  >
                    Tip: Click the stacked folio cards on the right to flip through, or click empty paper to stamp.
                  </motion.p>
                </div>

                {/* Right 5 cols: Interactive Physical Stacked Folio Deck */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="lg:col-span-5"
                >
                  <InteractiveFolioDeck />
                </motion.div>
              </div>
            </div>
          </section>

          {/* ================= BOLD INK MARQUEE STRIP ================= */}
          <div className="border-y-2 border-[#18181B] bg-[#18181B] text-[#FBFBF8] py-3.5 overflow-hidden select-none">
            <div className="animate-editorial-marquee">
              {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center gap-6 px-6 font-mono text-xs font-bold uppercase tracking-[0.2em]"
                >
                  <span>{item}</span>
                  <span className="w-2 h-2 rotate-45 bg-[#EA580C]" aria-hidden="true" />
                </span>
              ))}
            </div>
          </div>

          {/* ================= STORY / ABOUT PREVIEW ================= */}
          <section id="story" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl mb-14"
            >
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#EA580C] mb-2">
                Why UPSC NewsHub
              </p>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl text-[#18181B] tracking-tight leading-tight">
                A thoughtful front door to your private preparation workspace.
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {STORY_CARDS.map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.article
                    key={card.number}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    whileHover={{ y: -6 }}
                    className="bg-white rounded-2xl border-2 border-[#18181B] shadow-[6px_6px_0px_#18181B] p-7 flex flex-col justify-between space-y-6 transition-transform"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-11 h-11 rounded-xl border-2 border-[#18181B] flex items-center justify-center ${card.accent}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#F2EFE8] border border-[#18181B]/20 text-[#18181B]">
                        {card.number} · {card.tag}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <h3 className="font-serif font-bold text-2xl text-[#18181B] leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[#52525B] leading-relaxed">{card.body}</p>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>

          {/* ================= BOLD ROYAL BLUE INVITATION BANNER ================= */}
          <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="rounded-3xl bg-[#1E3A8A] text-[#FBFBF8] border-2 border-[#18181B] shadow-[10px_10px_0px_#18181B] p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8"
            >
              <div className="space-y-3 max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FED7AA]">
                  Members Desk
                </p>
                <h2 className="font-serif font-bold text-3xl sm:text-4xl leading-tight">
                  Ready to step inside your private UPSC study space?
                </h2>
                <p className="text-sm sm:text-base text-[#DBEAFE] leading-relaxed">
                  All daily material and personal preparation tools stay cleanly inside behind your
                  account login.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 shrink-0">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#DC4C06] text-white font-bold text-sm border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] hover:-translate-y-0.5 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FBFBF8] hover:bg-[#F2EFE8] text-[#18181B] font-bold text-sm border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] hover:-translate-y-0.5 transition-all"
                >
                  <span>Create Account</span>
                </Link>
              </div>
            </motion.div>
          </section>
        </main>

        {/* ================= CLEAN FOOTER ================= */}
        <footer className="border-t-2 border-[#18181B] bg-[#F2EFE8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <BrandMark variant="light" />
            <div className="flex flex-wrap items-center gap-6 text-xs font-bold text-[#3F3F46]">
              <Link to="/" className="hover:text-[#1E3A8A] transition-colors">
                Home
              </Link>
              <Link to="/about" className="hover:text-[#1E3A8A] transition-colors">
                About
              </Link>
              <Link to="/login" className="hover:text-[#1E3A8A] transition-colors">
                Login
              </Link>
              <Link to="/register" className="hover:text-[#1E3A8A] transition-colors">
                Sign Up
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
