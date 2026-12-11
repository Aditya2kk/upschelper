import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FileSearch,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  LogIn,
  Newspaper,
  Quote,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { BrandMark } from '../components/BrandMark';
import { AnimatedEditorialBackdrop } from '../components/AnimatedEditorialBackdrop';
import { useAuthStore } from '../store/authStore';

interface DemoScenario {
  id: string;
  label: string;
  query: string;
  gsTag: string;
  source: string;
  pageBadge: string;
  headline: string;
  excerptBefore: string;
  highlight: string;
  excerptAfter: string;
  scoreNote: string;
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'defence',
    label: 'Defence RAG',
    query: 'BrahMos supersonic missile DRDO',
    gsTag: 'GS PAPER III · SECURITY',
    source: 'The Hindu — Delhi Edition',
    pageBadge: 'PAGE 5 · CHUNK #2',
    headline: 'DRDO & Tri-Service Strategic Readiness Update',
    excerptBefore: 'India successfully validated the extended-range ',
    highlight: 'BrahMos supersonic cruise missile',
    excerptAfter: ' alongside joint maritime surveillance drills in the Bay of Bengal.',
    scoreNote: 'Whole-word + synonym match (+55 pts) · Zero outside facts',
  },
  {
    id: 'economy',
    label: 'Economy GS-III',
    query: 'RBI UPI cross-border remittance',
    gsTag: 'GS PAPER III · ECONOMY',
    source: 'The Indian Express — National',
    pageBadge: 'PAGE 11 · CHUNK #1',
    headline: 'RBI Expands Bilateral UPI–PayNow–AANI Corridors',
    excerptBefore: 'Direct bilateral settlement rails slash average remittance fees from 5.5% to ',
    highlight: 'under 1.2% with sub-15s settlement',
    excerptAfter: ', advancing Rupee Internationalisation beyond SWIFT.',
    scoreNote: 'Exact passage extracted · 200-word Mains structure ready',
  },
  {
    id: 'polity',
    label: 'Polity GS-II',
    query: 'Supreme Court federalism constitutional bench',
    gsTag: 'GS PAPER II · POLITY',
    source: 'PIB & Editorial Digest PDF',
    pageBadge: 'PAGE 3 · CHUNK #4',
    headline: 'Constitution Bench Clarifies Cooperative Federalism Scope',
    excerptBefore: 'The five-judge bench underscored that ',
    highlight: 'Article 131 and fiscal devolution norms',
    excerptAfter: ' must preserve institutional balance between Union and State legislatures.',
    scoreNote: 'Verified against uploaded PDF · Prelims MCQ generated',
  },
];

const MARQUEE_ITEMS = [
  'GS-I · History & Society',
  'GS-II · Polity & Governance',
  'GS-III · Economy & Security',
  'GS-IV · Ethics & Integrity',
  'The Hindu Archives',
  'Indian Express Editions',
  'PIB Daily Briefings',
  '400-Word Chunk Indexing',
  'Zero-Hallucination Citations',
  'Prelims MCQ Drills',
  '200-Word Mains Frameworks',
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    tag: 'INGEST',
    title: 'Morning broadsheets & personal PDFs',
    body: 'Browse daily synced newspaper archives or upload your own study notes, committee reports, and coaching PDFs up to 50 MB.',
    meta: 'PDF magic-byte verified · Async background indexing',
  },
  {
    number: '02',
    tag: 'INDEX',
    title: '400-word sliding windows with OCR fallback',
    body: 'Every page is normalized and split into 400-word chunks with 50-word overlap so arguments never break mid-sentence. Scanned pages trigger batch OCR automatically.',
    meta: 'Exact page & chunk provenance preserved in PostgreSQL',
  },
  {
    number: '03',
    tag: 'VERIFY',
    title: 'Grounded answers — or an honest "Not Found"',
    body: 'Weighted whole-word & domain synonym scoring retrieves only genuinely matching passages and cites exact page numbers. If a topic is absent, the desk explicitly tells you.',
    meta: 'Weighted keyword retrieval + optional Gemini synthesis',
  },
];

const headlineReveal = {
  hidden: { y: '105%', opacity: 0 },
  visible: (i: number) => ({
    y: '0%',
    opacity: 1,
    transition: { duration: 0.65, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const floatingCardY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const secondaryChipY = useTransform(scrollYProgress, [0, 1], [0, 26]);

  // Smoothly scroll to hash anchors (#workflow, #features, #about) when navigated from other routes
  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash]);

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [typedQuery, setTypedQuery] = useState('');
  const [phase, setPhase] = useState<'typing' | 'scanning' | 'cited'>('typing');
  const [manualLock, setManualLock] = useState(false);

  const activeScenario = DEMO_SCENARIOS[scenarioIdx];

  // Live typing -> scanning -> cited animation loop
  useEffect(() => {
    setTypedQuery('');
    setPhase('typing');

    const full = activeScenario.query;
    let charIdx = 0;
    let scanTimer: ReturnType<typeof setTimeout> | undefined;
    let nextTimer: ReturnType<typeof setTimeout> | undefined;

    const typeInterval = setInterval(() => {
      charIdx += 1;
      setTypedQuery(full.slice(0, charIdx));
      if (charIdx >= full.length) {
        clearInterval(typeInterval);
        setPhase('scanning');
        scanTimer = setTimeout(() => {
          setPhase('cited');
          if (!manualLock) {
            nextTimer = setTimeout(() => {
              setScenarioIdx((prev) => (prev + 1) % DEMO_SCENARIOS.length);
            }, 4200);
          }
        }, 720);
      }
    }, 34);

    return () => {
      clearInterval(typeInterval);
      if (scanTimer) clearTimeout(scanTimer);
      if (nextTimer) clearTimeout(nextTimer);
    };
  }, [activeScenario.query, scenarioIdx, manualLock]);

  const handleSelectScenario = (index: number) => {
    setManualLock(false);
    setScenarioIdx(index);
  };

  return (
    <div className="min-h-screen bg-[#f7f4ed] text-[#141311] flex flex-col relative">
      <AnimatedEditorialBackdrop accent="vermilion" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <main className="flex-1">
          {/* ================= ANIMATED HERO ================= */}
          <section ref={heroRef} className="relative overflow-hidden border-b border-[#dcd5c7]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                {/* Left 7 cols */}
                <div className="lg:col-span-7 space-y-7">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/85 border border-[#d6cebf] shadow-sm font-mono text-[11px] uppercase tracking-[0.14em] text-[#4a453d]"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#b83b24] opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#b83b24]" />
                    </span>
                    <span>Civil Services Research &amp; Current Affairs Desk</span>
                  </motion.div>

                  {/* Masked line-by-line serif reveal */}
                  <h1 className="font-serif font-bold text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.06] tracking-[-0.02em] text-[#141311]">
                    <span className="block overflow-hidden pb-1">
                      <motion.span className="block" custom={0} variants={headlineReveal} initial="hidden" animate="visible">
                        Read the morning paper
                      </motion.span>
                    </span>
                    <span className="block overflow-hidden pb-1">
                      <motion.span className="block" custom={1} variants={headlineReveal} initial="hidden" animate="visible">
                        like a <span className="italic text-[#b83b24] font-semibold">Civil Servant</span>,
                      </motion.span>
                    </span>
                    <span className="block overflow-hidden">
                      <motion.span className="block" custom={2} variants={headlineReveal} initial="hidden" animate="visible">
                        not an endless feed.
                      </motion.span>
                    </span>
                  </h1>

                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.24 }}
                    className="text-base sm:text-lg text-[#4a453d] leading-relaxed max-w-xl"
                  >
                    UPSC NewsHub pairs daily Indian newspaper archives with a document-grounded
                    research workspace. Upload any PDF, query by GS subject, and get structured
                    Prelims &amp; Mains briefs anchored to exact page numbers.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.32 }}
                    className="flex flex-wrap items-center gap-3.5 pt-1"
                  >
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                      <Link
                        to="/login"
                        className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#141311] text-[#f7f4ed] hover:bg-[#b83b24] font-semibold text-sm transition-colors shadow-[0_12px_28px_-10px_rgba(20,19,17,0.45)]"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Login to Workspace</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </motion.div>

                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                      <Link
                        to={isAuthenticated ? '/dashboard' : '/register'}
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/90 border border-[#cbc3b4] text-[#141311] hover:border-[#141311] font-semibold text-sm transition-colors shadow-sm"
                      >
                        <span>{isAuthenticated ? 'Open Dashboard' : 'Create Free Account'}</span>
                      </Link>
                    </motion.div>

                    <Link
                      to="/about"
                      className="inline-flex items-center gap-1.5 px-2.5 py-3 text-sm font-semibold text-[#57524a] hover:text-[#b83b24] transition-colors"
                    >
                      <span>About platform</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </motion.div>

                  {/* Real technical metrics strip */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="grid grid-cols-3 gap-4 pt-6 border-t border-[#dcd5c7] max-w-xl"
                  >
                    <div>
                      <p className="font-mono text-lg sm:text-xl font-semibold text-[#141311]">400w / 50w</p>
                      <p className="text-xs text-[#6d665c] mt-0.5">Overlapping chunk index</p>
                    </div>
                    <div className="border-l border-[#dcd5c7] pl-4">
                      <p className="font-mono text-lg sm:text-xl font-semibold text-[#141311]">GS I – IV</p>
                      <p className="text-xs text-[#6d665c] mt-0.5">Syllabus-mapped briefs</p>
                    </div>
                    <div className="border-l border-[#dcd5c7] pl-4">
                      <p className="font-mono text-lg sm:text-xl font-semibold text-[#141311]">Page-Cited</p>
                      <p className="text-xs text-[#6d665c] mt-0.5">Zero-hallucination RAG</p>
                    </div>
                  </motion.div>
                </div>

                {/* Right 5 cols: Live Kinetic Typing + Scanning + Citation Simulator */}
                <motion.div
                  style={{ y: floatingCardY }}
                  initial={{ opacity: 0, y: 28, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onMouseEnter={() => setManualLock(true)}
                  onMouseLeave={() => setManualLock(false)}
                  className="lg:col-span-5 relative"
                >
                  {/* Floating archival status chip (parallax wrapper + gentle float) */}
                  <motion.div
                    style={{ y: secondaryChipY }}
                    className="hidden sm:block absolute -top-4 -right-2 z-20"
                  >
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#141311] text-[#f7f4ed] border border-[#322f2a] shadow-lg font-mono text-[10.5px]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>LIVE RETRIEVAL ENGINE</span>
                    </motion.div>
                  </motion.div>

                  {/* Stacked paper offset plate */}
                  <div
                    className="hidden sm:block absolute inset-0 translate-x-3 translate-y-3 rounded-2xl bg-[#e7e0d2]/90 border border-[#d6cebf]"
                    aria-hidden="true"
                  />

                  <div className="relative rounded-2xl bg-white/95 backdrop-blur-md border border-[#cfc7b8] shadow-[0_24px_60px_-24px_rgba(20,19,17,0.3)] overflow-hidden">
                    {/* Interactive Scenario Selector */}
                    <div className="px-4 py-3 bg-[#f4f0e6] border-b border-[#e2dbce] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {DEMO_SCENARIOS.map((sc, i) => {
                          const active = i === scenarioIdx;
                          return (
                            <button
                              key={sc.id}
                              type="button"
                              onClick={() => handleSelectScenario(i)}
                              className={`relative px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                                active ? 'text-[#f7f4ed]' : 'text-[#57524a] hover:text-[#141311]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="hero-scenario-pill"
                                  className="absolute inset-0 rounded-md bg-[#141311]"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                />
                              )}
                              <span className="relative z-10">{sc.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      <span className="font-mono text-[10px] text-[#736c61] hidden sm:inline">
                        INTERACTIVE
                      </span>
                    </div>

                    {/* Live Typing Search Input */}
                    <div className="px-5 pt-4 pb-3 border-b border-[#ece6da]">
                      <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#faf8f3] border border-[#dcd5c7]">
                        <Search className="w-3.5 h-3.5 text-[#b83b24] shrink-0" />
                        <span className="font-mono text-xs text-[#141311] truncate">
                          {typedQuery}
                          <span className="inline-block w-1.5 h-3.5 bg-[#b83b24] ml-0.5 align-middle animate-pulse" />
                        </span>
                      </div>
                    </div>

                    {/* Live Animated Broadsheet Scan & Citation Stage */}
                    <div className="p-5 min-h-[268px] relative overflow-hidden flex flex-col justify-between">
                      {/* Animated scanner sweep during 'scanning' phase */}
                      <AnimatePresence>
                        {phase === 'scanning' && (
                          <motion.div
                            key="scan-line"
                            initial={{ top: '0%', opacity: 0.9 }}
                            animate={{ top: '100%', opacity: 0.9 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.68, ease: 'easeInOut' }}
                            className="absolute left-0 right-0 h-12 pointer-events-none z-20"
                            style={{
                              background:
                                'linear-gradient(180deg, transparent 0%, rgba(184,59,36,0.22) 85%, rgba(184,59,36,0.75) 100%)',
                            }}
                          />
                        )}
                      </AnimatePresence>

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeScenario.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.28 }}
                          className="space-y-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-[#141311] text-[#f7f4ed]">
                              {activeScenario.gsTag}
                            </span>
                            <motion.span
                              animate={
                                phase === 'cited'
                                  ? { scale: [0.92, 1.05, 1], opacity: 1 }
                                  : { scale: 0.96, opacity: 0.55 }
                              }
                              transition={{ duration: 0.35 }}
                              className="font-mono text-[10.5px] font-bold text-[#b83b24]"
                            >
                              {activeScenario.pageBadge}
                            </motion.span>
                          </div>

                          <div className="p-4 rounded-xl bg-[#faf8f3] border border-[#e5dfd2] space-y-2">
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[#736c61]">
                              {activeScenario.source}
                            </p>
                            <h3 className="font-serif font-bold text-base text-[#141311] leading-snug">
                              {activeScenario.headline}
                            </h3>
                            <p className="text-xs leading-relaxed text-[#4a453d]">
                              &ldquo;{activeScenario.excerptBefore}
                              <motion.mark
                                animate={{
                                  backgroundColor: phase === 'cited' ? '#f9ded5' : 'transparent',
                                  color: phase === 'cited' ? '#8f2916' : '#4a453d',
                                }}
                                transition={{ duration: 0.35 }}
                                className="px-1 rounded font-semibold"
                              >
                                {activeScenario.highlight}
                              </motion.mark>
                              {activeScenario.excerptAfter}&rdquo;
                            </p>
                          </div>

                          <motion.div
                            animate={{
                              opacity: phase === 'cited' ? 1 : 0.45,
                              y: phase === 'cited' ? 0 : 4,
                            }}
                            transition={{ duration: 0.3 }}
                            className="flex items-start gap-2 p-2.5 rounded-lg bg-[#eef5f1] border border-[#c9dfd3]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#1b4d3e] shrink-0 mt-0.5" />
                            <p className="text-[11.5px] text-[#1b4d3e] font-medium">
                              {phase === 'cited' ? activeScenario.scoreNote : 'Scanning 400-word overlapping chunks...'}
                            </p>
                          </motion.div>
                        </motion.div>
                      </AnimatePresence>

                      <div className="pt-3.5 mt-3 border-t border-[#ece6da] flex items-center justify-between text-[11px] font-mono text-[#736c61]">
                        <span>Select any topic tab above</span>
                        <Link
                          to="/login"
                          className="text-[#b83b24] hover:underline font-semibold inline-flex items-center gap-1"
                        >
                          <span>Try with your PDF</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* ================= EDITORIAL MARQUEE ================= */}
          <div className="border-b border-[#dcd5c7] bg-[#efeae0]/85 py-3 overflow-hidden select-none">
            <div className="animate-editorial-marquee">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center gap-4 px-5 font-mono text-xs uppercase tracking-[0.12em] text-[#4a453d]"
                >
                  <span>{item}</span>
                  <span className="w-1 h-1 rounded-full bg-[#b83b24]" aria-hidden="true" />
                </span>
              ))}
            </div>
          </div>

          {/* ================= 3-STEP WORKFLOW ================= */}
          <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl mb-14"
            >
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b83b24] font-semibold mb-2">
                How It Works
              </p>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl text-[#141311] tracking-tight">
                From a 20-page morning newspaper to a verified Mains note in seconds.
              </h2>
            </motion.div>

            <div className="relative">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                style={{ originX: 0 }}
                className="hidden md:block absolute top-6 left-0 right-0 h-px bg-[#cfc7b8]"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {WORKFLOW_STEPS.map((step, i) => (
                  <motion.article
                    key={step.number}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.5, delay: i * 0.12 }}
                    whileHover={{ y: -5 }}
                    className="relative bg-white/95 backdrop-blur-sm rounded-2xl border border-[#dcd5c7] p-6 sm:p-7 flex flex-col justify-between shadow-sm hover:border-[#b83b24]/60 hover:shadow-[0_18px_40px_-20px_rgba(20,19,17,0.2)] transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#141311] text-[#f7f4ed]">
                          {step.number} / {step.tag}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-xl text-[#141311] leading-snug mb-3">
                        {step.title}
                      </h3>
                      <p className="text-sm text-[#4a453d] leading-relaxed">{step.body}</p>
                    </div>
                    <p className="mt-6 pt-4 border-t border-[#ece6da] font-mono text-[11px] text-[#736c61]">
                      {step.meta}
                    </p>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          {/* ================= BENTO FEATURES ================= */}
          <section id="features" className="border-y border-[#dcd5c7] bg-[#efeae0]/65 backdrop-blur-[2px] py-20 lg:py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
              >
                <div className="max-w-xl">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b83b24] font-semibold mb-2">
                    Platform Capabilities
                  </p>
                  <h2 className="font-serif font-bold text-3xl sm:text-4xl text-[#141311] tracking-tight">
                    Built for focused revision, not distraction.
                  </h2>
                </div>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141311] hover:text-[#b83b24] transition-colors"
                >
                  <span>Explore technical architecture</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ y: -5 }}
                  className="md:col-span-7 bg-white/95 rounded-2xl border border-[#dcd5c7] p-7 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#f9ece8] border border-[#ecc9be] flex items-center justify-center text-[#b83b24] mb-5">
                      <FileSearch className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif font-bold text-2xl text-[#141311] mb-2.5">
                      Document-Grounded RAG with Exact Page Citations
                    </h3>
                    <p className="text-sm text-[#4a453d] leading-relaxed max-w-xl">
                      Ask a question against any uploaded newspaper or report. Whole-word and
                      domain-synonym scoring prevents substring noise, cites exact page numbers, and
                      explicitly refuses to invent answers when a topic isn&apos;t in the document.
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2 font-mono text-[11px]">
                    {['Defence & IR', 'Polity', 'Economy', 'Environment', 'Science & Tech'].map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded bg-[#f7f4ed] border border-[#e0d9cb] text-[#4a453d]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0.08 }}
                  whileHover={{ y: -5 }}
                  className="md:col-span-5 bg-white/95 rounded-2xl border border-[#dcd5c7] p-7 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#edf4f0] border border-[#c6ded0] flex items-center justify-center text-[#1b4d3e] mb-5">
                      <Newspaper className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif font-bold text-2xl text-[#141311] mb-2.5">
                      Automated Newspaper Library
                    </h3>
                    <p className="text-sm text-[#4a453d] leading-relaxed">
                      Calendar-indexed daily editions with an embedded full-width reader — jump back
                      to any date&apos;s edition without hunting through chat folders.
                    </p>
                  </div>
                  <p className="mt-6 font-mono text-xs text-[#1b4d3e] font-medium">
                    Daily schedule · Deduplicated archive manifest
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0.12 }}
                  whileHover={{ y: -5 }}
                  className="md:col-span-5 bg-white/95 rounded-2xl border border-[#dcd5c7] p-7 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#faf3e3] border border-[#e7d5ac] flex items-center justify-center text-[#a17422] mb-5">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif font-bold text-2xl text-[#141311] mb-2.5">
                      Prelims MCQs &amp; Mains Frameworks
                    </h3>
                    <p className="text-sm text-[#4a453d] leading-relaxed">
                      Generate 5 grounded Prelims practice questions or a structured 200-word Mains
                      answer (Introduction, Evidence, Way Forward) directly from your reading material.
                    </p>
                  </div>
                  <p className="mt-6 font-mono text-xs text-[#a17422] font-medium">
                    GS Paper I · II · III · IV aligned
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0.16 }}
                  whileHover={{ y: -5 }}
                  className="md:col-span-7 bg-white/95 rounded-2xl border border-[#dcd5c7] p-7 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#f2f0ec] border border-[#d6d0c4] flex items-center justify-center text-[#141311] mb-5">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif font-bold text-2xl text-[#141311] mb-2.5">
                      Private, Role-Protected &amp; Production-Hardened
                    </h3>
                    <p className="text-sm text-[#4a453d] leading-relaxed max-w-xl">
                      Every uploaded document is scoped strictly to its owner. Authentication uses
                      short-lived JWTs paired with one-time rotating SHA-256-hashed refresh tokens,
                      IP rate limiting, strict PDF validation, and role-based admin isolation.
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[#57524a]">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#1b4d3e]" /> Rotating refresh tokens
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#1b4d3e]" /> 50 MB PDF header verification
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#1b4d3e]" /> Spring Boot 3 + PostgreSQL
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* ================= ABOUT PREVIEW & FINAL CTA ================= */}
          <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="rounded-3xl bg-[#141311] text-[#f7f4ed] p-8 sm:p-12 lg:p-14 border border-[#2c2a26] relative overflow-hidden"
            >
              {/* Subtle animated orbital ring inside dark CTA band */}
              <motion.svg
                animate={{ rotate: 360 }}
                transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}
                className="absolute -right-24 -bottom-24 w-96 h-96 opacity-[0.14] pointer-events-none"
                viewBox="0 0 300 300"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="150" cy="150" r="130" stroke="#e5b967" strokeWidth="1" strokeDasharray="5 8" />
                <circle cx="150" cy="150" r="88" stroke="#e06d53" strokeWidth="1" strokeDasharray="3 7" />
              </motion.svg>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#e5b967]">
                    <Quote className="w-3.5 h-3.5" />
                    <span>About UPSC NewsHub</span>
                  </div>
                  <h2 className="font-serif font-bold text-3xl sm:text-4xl leading-tight">
                    Why we built a calm, verifiable study desk instead of another noisy aggregator.
                  </h2>
                  <p className="text-sm sm:text-base text-[#b8b1a5] leading-relaxed">
                    UPSC aspirants spend hours jumping between Telegram channels, unsearchable PDFs,
                    and generic chatbots that fabricate facts. UPSC NewsHub brings daily newspapers,
                    personal notes, and citation-first analysis together in one transparent platform.
                  </p>
                  <div className="pt-2">
                    <Link
                      to="/about"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#e5b967] hover:text-white transition-colors"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Read the full About &amp; Architecture page</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 lg:border-l lg:border-[#2c2a26] lg:pl-10 space-y-4">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9c9487]">
                    Ready to start today&apos;s edition?
                  </p>
                  <div className="flex flex-col gap-3">
                    <Link
                      to="/login"
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#b83b24] hover:bg-[#cf472d] text-white font-semibold text-sm transition-colors"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Login to Your Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to={isAuthenticated ? '/dashboard' : '/register'}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#22201d] hover:bg-[#2c2a26] border border-[#383530] text-[#f7f4ed] font-semibold text-sm transition-colors"
                    >
                      <span>{isAuthenticated ? 'Open Workspace Dashboard' : 'Create Aspirant Account'}</span>
                    </Link>
                  </div>
                  <p className="text-xs text-[#8a8275] leading-relaxed">
                    Free for UPSC CSE preparation. Supports Aspirant (`USER`) and Administrator
                    (`ADMIN`) workspaces.
                  </p>
                </div>
              </div>
            </motion.div>
          </section>
        </main>

        {/* ================= FOOTER ================= */}
        <footer className="border-t border-[#dcd5c7] bg-[#efeae0]/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <BrandMark variant="light" />
            <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#57524a]">
              <Link to="/about" className="hover:text-[#141311] transition-colors">
                About
              </Link>
              <Link to="/login" className="hover:text-[#141311] transition-colors">
                Login
              </Link>
              <Link to="/register" className="hover:text-[#141311] transition-colors">
                Create Account
              </Link>
              <a
                href="https://github.com/Aditya2kk/upschelper"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#141311] transition-colors inline-flex items-center gap-1"
              >
                <span>GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
