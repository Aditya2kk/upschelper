import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Feather,
  Lock,
  LogIn,
  Sparkles,
} from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { BrandMark } from '../components/BrandMark';
import { CreativeMotionCanvas } from '../components/CreativeMotionCanvas';
import { KineticAstrolabe } from '../components/KineticAstrolabe';
import { useAuthStore } from '../store/authStore';

const ROTATING_WORDS = ['Focused.', 'Structured.', 'Disciplined.', 'Yours.'];

const MARQUEE_PILLARS = [
  'Civil Services Preparation',
  'Calm Reading Experience',
  'Structured Clarity',
  'Private Member Workspace',
  'Focused Daily Habit',
  'Built for Serious Aspirants',
];

const STORY_PILLARS = [
  {
    icon: Compass,
    index: '01',
    title: 'Crafted for Serious Preparation',
    body: 'Designed as a calm, intentional sanctuary for UPSC aspirants who want depth and clarity instead of noisy, scattered feeds.',
  },
  {
    icon: Feather,
    index: '02',
    title: 'Minimal Outside. Powerful Inside.',
    body: 'Everything you need for daily study, organization, and focused revision waits cleanly inside your personal account once you sign in.',
  },
  {
    icon: Lock,
    index: '03',
    title: 'Private & Secure by Design',
    body: 'Your workspace is protected behind authenticated sessions so your reading journey, personal materials, and progress stay strictly yours.',
  },
];

interface SpotlightCardProps {
  icon: React.ComponentType<{ className?: string }>;
  index: string;
  title: string;
  body: string;
  delay: number;
}

const SpotlightPillarCard: React.FC<SpotlightCardProps> = ({
  icon: Icon,
  index,
  title,
  body,
  delay,
}) => {
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      onMouseMove={handleMove}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className="relative rounded-2xl bg-[#161412]/80 border border-white/10 p-7 overflow-hidden backdrop-blur-md transition-colors hover:border-[#f0c05a]/45"
    >
      {/* Dynamic cursor-following warm spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(229,99,72,0.18), rgba(240,192,90,0.06) 45%, transparent 72%)`,
        }}
      />

      <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
        <div className="flex items-center justify-between">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#e56348]/20 to-[#f0c05a]/15 border border-[#f0c05a]/30 flex items-center justify-center text-[#f0c05a]">
            <Icon className="w-5 h-5" />
          </div>
          <span className="font-mono text-xs tracking-[0.2em] text-[#787166]">{index}</span>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-serif font-bold text-xl text-[#faf8f3] leading-snug">{title}</h3>
          <p className="text-sm text-[#a39c90] leading-relaxed">{body}</p>
        </div>
      </div>
    </motion.article>
  );
};

const headlineLine = {
  hidden: { y: '110%', opacity: 0 },
  visible: (i: number) => ({
    y: '0%',
    opacity: 1,
    transition: { duration: 0.72, delay: 0.1 * i, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export const LandingPage: React.FC = () => {
  const { isAuthenticated, sessionVerified } = useAuthStore();
  const canEnterWorkspace = isAuthenticated && sessionVerified;
  const [wordIndex, setWordIndex] = useState(0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  useEffect(() => {
    const id = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-[#0c0b0a] text-[#faf8f3] flex flex-col relative selection:bg-[#e56348]/30 selection:text-white">
      {/* Live interactive 60fps constellation & morphing aurora canvas */}
      <CreativeMotionCanvas theme="vermilion" />

      {/* Glowing scroll progress hairline */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#e56348] via-[#f0c05a] to-[#e56348] origin-left z-[60] pointer-events-none"
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <main className="flex-1">
          {/* ================= CREATIVE ANIMATED HERO ================= */}
          <section className="relative min-h-[calc(100vh-72px)] flex items-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 w-full">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                {/* Left 7 cols: Kinetic Brand Typography + Entrance CTAs */}
                <div className="lg:col-span-7 space-y-7">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/15 backdrop-blur-md font-mono text-[11px] uppercase tracking-[0.18em] text-[#f0c05a]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#e56348]" />
                    <span>UPSC NewsHub · Civil Services Platform</span>
                  </motion.div>

                  <h1 className="font-serif font-bold text-4xl sm:text-5xl lg:text-[4.1rem] leading-[1.06] tracking-[-0.02em]">
                    <span className="block overflow-hidden pb-1">
                      <motion.span
                        className="block text-[#faf8f3]"
                        custom={0}
                        variants={headlineLine}
                        initial="hidden"
                        animate="visible"
                      >
                        Prepare with clarity,
                      </motion.span>
                    </span>
                    <span className="block overflow-hidden pb-1">
                      <motion.span
                        className="block kinetic-shimmer-text italic font-semibold"
                        custom={1}
                        variants={headlineLine}
                        initial="hidden"
                        animate="visible"
                      >
                        not chaos.
                      </motion.span>
                    </span>
                  </h1>

                  {/* Morphing animated word accent */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.24 }}
                    className="flex items-center gap-3 text-lg sm:text-xl font-medium text-[#cbc3b4]"
                  >
                    <span>A private UPSC desk that is</span>
                    <span className="relative inline-flex h-8 min-w-[140px] items-center overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={ROTATING_WORDS[wordIndex]}
                          initial={{ y: 24, opacity: 0, filter: 'blur(4px)' }}
                          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                          exit={{ y: -24, opacity: 0, filter: 'blur(4px)' }}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                          className="font-serif italic font-bold text-[#f0c05a]"
                        >
                          {ROTATING_WORDS[wordIndex]}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.32 }}
                    className="text-base sm:text-lg text-[#9e9689] leading-relaxed max-w-xl"
                  >
                    Step into a dedicated space built for India&apos;s Civil Services aspirants.
                    Sign in to access your private study desk, keep your daily preparation
                    disciplined, and leave every distraction outside.
                  </motion.p>

                  {/* Primary Action Buttons */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.4 }}
                    className="flex flex-wrap items-center gap-4 pt-2"
                  >
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                      <Link
                        to="/login"
                        className="btn-sheen group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#b83b24] via-[#d14b32] to-[#e06343] text-white font-semibold text-sm shadow-[0_14px_34px_-10px_rgba(229,99,72,0.75)] transition-all"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Login to Enter</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </motion.div>

                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                      <Link
                        to={canEnterWorkspace ? '/dashboard' : '/register'}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 hover:border-[#f0c05a]/55 text-[#faf8f3] font-semibold text-sm backdrop-blur-md transition-all"
                      >
                        <span>{canEnterWorkspace ? 'Open Workspace' : 'Create Free Account'}</span>
                      </Link>
                    </motion.div>

                    <Link
                      to="/about"
                      className="inline-flex items-center gap-1.5 px-2 py-3 text-sm font-medium text-[#a39c90] hover:text-[#f0c05a] transition-colors"
                    >
                      <span>About us</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </motion.div>

                  {/* Subtle interactive hint */}
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.85, duration: 0.6 }}
                    className="font-mono text-[11px] text-[#6d665c] pt-2"
                  >
                    Tip: Move or click anywhere on the canvas to interact with the constellation.
                  </motion.p>
                </div>

                {/* Right 5 cols: Creative 3D Mouse-Tilting Kinetic Astrolabe Sculpture */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="lg:col-span-5 flex items-center justify-center"
                >
                  <KineticAstrolabe
                    theme="vermilion"
                    size="lg"
                    captionTop="CIVIL SERVICES"
                    captionBottom="NEWSHUB"
                  />
                </motion.div>
              </div>
            </div>
          </section>

          {/* ================= KINETIC MARQUEE RIBBON ================= */}
          <div className="border-y border-white/10 bg-[#141311]/70 backdrop-blur-md py-3.5 overflow-hidden select-none">
            <div className="animate-editorial-marquee">
              {[...MARQUEE_PILLARS, ...MARQUEE_PILLARS].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center gap-5 px-6 font-mono text-xs uppercase tracking-[0.18em] text-[#b8b1a5]"
                >
                  <span>{item}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f0c05a]" aria-hidden="true" />
                </span>
              ))}
            </div>
          </div>

          {/* ================= VISION / ABOUT PREVIEW ================= */}
          <section id="vision" className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55 }}
              className="max-w-2xl mb-14"
            >
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f0c05a] font-semibold mb-3">
                The Philosophy
              </p>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl text-[#faf8f3] tracking-tight leading-tight">
                A quiet entrance to a focused UPSC preparation space.
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STORY_PILLARS.map((item, idx) => (
                <SpotlightPillarCard
                  key={item.index}
                  icon={item.icon}
                  index={item.index}
                  title={item.title}
                  body={item.body}
                  delay={idx * 0.12}
                />
              ))}
            </div>
          </section>

          {/* ================= ANIMATED BEAM CTA GATE ================= */}
          <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6 }}
              className="animated-beam-border rounded-3xl p-[1.5px] shadow-[0_24px_70px_-24px_rgba(229,99,72,0.45)]"
            >
              <div className="relative z-10 rounded-[22.5px] bg-[#131210]/95 backdrop-blur-xl px-8 py-12 sm:px-14 sm:py-16 text-center space-y-6">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#f0c05a]">
                  Members Workspace
                </p>
                <h2 className="font-serif font-bold text-3xl sm:text-4xl text-[#faf8f3] max-w-2xl mx-auto leading-tight">
                  Ready to step inside your personal study desk?
                </h2>
                <p className="text-sm sm:text-base text-[#9e9689] max-w-xl mx-auto leading-relaxed">
                  All daily resources, tools, and personal workspace features stay securely inside
                  behind your login.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <Link
                    to="/login"
                    className="btn-sheen inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#b83b24] to-[#e06343] text-white font-semibold text-sm shadow-[0_12px_28px_-8px_rgba(229,99,72,0.7)]"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#faf8f3] font-semibold text-sm transition-colors"
                  >
                    <span>Create Account</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </section>
        </main>

        {/* ================= MINIMAL FOOTER ================= */}
        <footer className="border-t border-white/10 bg-[#0c0b0a]/80 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <BrandMark variant="dark" />
            <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#9e9689]">
              <Link to="/" className="hover:text-[#faf8f3] transition-colors">
                Home
              </Link>
              <Link to="/about" className="hover:text-[#faf8f3] transition-colors">
                About
              </Link>
              <Link to="/login" className="hover:text-[#faf8f3] transition-colors">
                Login
              </Link>
              <Link to="/register" className="hover:text-[#faf8f3] transition-colors">
                Sign Up
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
