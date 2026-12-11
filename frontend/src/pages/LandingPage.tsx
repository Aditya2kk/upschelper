import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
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
  Newspaper,
  Quote,
  ShieldCheck,
} from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { BrandMark } from '../components/BrandMark';
import { useAuthStore } from '../store/authStore';

type SpecimenTab = 'citation' | 'syllabus' | 'archive';

const SPECIMEN_TABS: { id: SpecimenTab; code: string; label: string }[] = [
  { id: 'citation', code: '01', label: 'Page Citation' },
  { id: 'syllabus', code: '02', label: 'GS Mapping' },
  { id: 'archive', code: '03', label: 'e-Paper Desk' },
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

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<SpecimenTab>('citation');
  const [isPaused, setIsPaused] = useState(false);

  // Subtle auto-cycle through the live research desk preview unless hovered/clicked
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveTab((prev) => {
        if (prev === 'citation') return 'syllabus';
        if (prev === 'syllabus') return 'archive';
        return 'citation';
      });
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <div className="min-h-screen paper-grain text-[#141311] flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* ================= HERO ================= */}
        <section className="relative overflow-hidden border-b border-[#dcd5c7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left 7 columns: Editorial Headline & Actions */}
              <div className="lg:col-span-7 space-y-7">
                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={0}
                  className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-[#efeae0] border border-[#d6cebf] font-mono text-[11px] uppercase tracking-[0.14em] text-[#57524a]"
                >
                  <span className="w-2 h-2 rounded-full bg-[#b83b24]" />
                  <span>Civil Services Research &amp; Current Affairs Desk</span>
                </motion.div>

                <motion.h1
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={0.08}
                  className="font-serif font-bold text-4xl sm:text-5xl lg:text-[3.6rem] leading-[1.06] tracking-[-0.02em] text-[#141311]"
                >
                  Read the morning paper like a{' '}
                  <span className="italic text-[#b83b24] font-semibold">Civil Servant</span>,
                  not an endless feed.
                </motion.h1>

                <motion.p
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={0.16}
                  className="text-base sm:text-lg text-[#4a453d] leading-relaxed max-w-xl"
                >
                  UPSC NewsHub pairs daily Indian newspaper archives with a document-grounded
                  research workspace. Upload any PDF, query by UPSC topic, and receive structured
                  Prelims &amp; Mains briefs anchored to exact page numbers — never guesswork.
                </motion.p>

                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={0.24}
                  className="flex flex-wrap items-center gap-3.5 pt-1"
                >
                  {isAuthenticated ? (
                    <Link
                      to="/dashboard"
                      className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#141311] text-[#f7f4ed] hover:bg-[#b83b24] font-semibold text-sm transition-colors shadow-sm"
                    >
                      <span>Enter Research Workspace</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#141311] text-[#f7f4ed] hover:bg-[#b83b24] font-semibold text-sm transition-colors shadow-sm"
                      >
                        <span>Sign in to Workspace</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-white border border-[#cbc3b4] text-[#141311] hover:border-[#141311] font-semibold text-sm transition-colors"
                      >
                        <span>Create Free Account</span>
                      </Link>
                    </>
                  )}
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-[#57524a] hover:text-[#b83b24] transition-colors"
                  >
                    <span>About this platform</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </motion.div>

                {/* Honest technical specifications strip */}
                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={0.32}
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

              {/* Right 5 columns: Interactive Animated Editorial Specimen */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="lg:col-span-5"
              >
                <div className="relative">
                  {/* Stacked archival paper shadow layer */}
                  <div
                    className="hidden sm:block absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-2xl bg-[#e7e0d2] border border-[#d6cebf]"
                    aria-hidden="true"
                  />

                  <div className="relative rounded-2xl bg-white border border-[#cfc7b8] shadow-[0_20px_50px_-24px_rgba(20,19,17,0.28)] overflow-hidden">
                    {/* Specimen Window Header */}
                    <div className="px-5 py-3.5 bg-[#f4f0e6] border-b border-[#e2dbce] flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57524a]">
                        Live Desk Preview
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#1b4d3e] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1b4d3e]" />
                        GROUNDED MODE
                      </span>
                    </div>

                    {/* Interactive Tab Bar with Framer Motion layoutId */}
                    <div className="grid grid-cols-3 border-b border-[#e5dfd2] bg-[#faf8f3]">
                      {SPECIMEN_TABS.map((tab) => {
                        const selected = activeTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setActiveTab(tab.id);
                              setIsPaused(true);
                            }}
                            className={`relative py-3 px-2 text-center transition-colors ${
                              selected ? 'text-[#141311]' : 'text-[#736c61] hover:text-[#141311]'
                            }`}
                          >
                            <span className="font-mono text-[10px] text-[#b83b24] mr-1">{tab.code}</span>
                            <span className="text-xs font-semibold">{tab.label}</span>
                            {selected && (
                              <motion.div
                                layoutId="specimen-active-tab"
                                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#b83b24]"
                                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Animated Tab Panel Body */}
                    <div className="p-5 min-h-[305px] flex flex-col justify-between">
                      <AnimatePresence mode="wait">
                        {activeTab === 'citation' && (
                          <motion.div
                            key="citation"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-4"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10.5px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#f4f0e6] text-[#57524a] border border-[#e2dbce]">
                                Query: &ldquo;defence &amp; missile tests&rdquo;
                              </span>
                              <span className="font-mono text-[10.5px] font-semibold text-[#b83b24]">
                                PAGE 5 · CHUNK #2
                              </span>
                            </div>

                            <div className="p-4 rounded-xl bg-[#faf8f3] border border-[#e5dfd2] space-y-2.5">
                              <p className="font-serif font-semibold text-base text-[#141311] leading-snug">
                                DRDO &amp; Tri-Service Strategic Readiness Update
                              </p>
                              <p className="text-xs leading-relaxed text-[#4a453d]">
                                &ldquo;India successfully validated the extended-range{' '}
                                <mark className="bg-[#f9e1d8] text-[#8f2916] px-1 rounded font-medium">
                                  BrahMos supersonic cruise missile
                                </mark>{' '}
                                alongside joint maritime surveillance exercises.&rdquo;
                              </p>
                            </div>

                            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#eef5f1] border border-[#c9dfd3]">
                              <CheckCircle2 className="w-4 h-4 text-[#1b4d3e] shrink-0 mt-0.5" />
                              <div className="text-xs text-[#1b4d3e]">
                                <span className="font-semibold">Verified against source PDF.</span>{' '}
                                Whole-word &amp; domain synonym match (+55 pts). No unverified
                                facts added.
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {activeTab === 'syllabus' && (
                          <motion.div
                            key="syllabus"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-4"
                          >
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded font-mono text-[10.5px] font-semibold bg-[#141311] text-[#f7f4ed]">
                                GS PAPER III
                              </span>
                              <span className="font-mono text-[10.5px] text-[#736c61]">
                                Indian Economy · Monetary Policy
                              </span>
                            </div>

                            <h3 className="font-serif font-bold text-lg text-[#141311] leading-snug">
                              200-Word Mains Model Structure
                            </h3>

                            <div className="space-y-2.5 text-xs text-[#4a453d]">
                              <div className="pl-3 border-l-2 border-[#b83b24]">
                                <p className="font-semibold text-[#141311]">1. Introduction</p>
                                <p>Contextualizes RBI&apos;s bilateral UPI–PayNow–AANI corridor expansion.</p>
                              </div>
                              <div className="pl-3 border-l-2 border-[#a17422]">
                                <p className="font-semibold text-[#141311]">2. Core Evidence (Page 11)</p>
                                <p>Cuts remittance cost from 5.5% to &lt;1.2% and settlement under 15s.</p>
                              </div>
                              <div className="pl-3 border-l-2 border-[#1b4d3e]">
                                <p className="font-semibold text-[#141311]">3. Way Forward</p>
                                <p>Local currency settlement frameworks and cross-border AML alignment.</p>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {activeTab === 'archive' && (
                          <motion.div
                            key="archive"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-3.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-serif font-bold text-base text-[#141311]">
                                Daily Morning Editions
                              </span>
                              <span className="font-mono text-[10.5px] text-[#1b4d3e] font-semibold">
                                SYNCED 06:30 IST
                              </span>
                            </div>

                            {[
                              { title: 'The Hindu — Delhi Edition', meta: '20 pages · OCR Indexed', badge: 'READY' },
                              { title: 'The Indian Express — National', meta: '18 pages · Editorial Brief', badge: 'READY' },
                              { title: 'PIB & Yojana Compilation PDF', meta: 'User Upload · 14.2 MB', badge: 'CITED' },
                            ].map((paper) => (
                              <div
                                key={paper.title}
                                className="p-3 rounded-xl bg-[#faf8f3] border border-[#e5dfd2] flex items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-8 h-8 rounded-lg bg-white border border-[#dcd5c7] flex items-center justify-center shrink-0">
                                    <Newspaper className="w-4 h-4 text-[#b83b24]" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[#141311] truncate">{paper.title}</p>
                                    <p className="text-[11px] text-[#736c61]">{paper.meta}</p>
                                  </div>
                                </div>
                                <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-[#eef5f1] text-[#1b4d3e] shrink-0">
                                  {paper.badge}
                                </span>
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Bottom action bar inside specimen */}
                      <div className="pt-4 mt-4 border-t border-[#ece6da] flex items-center justify-between text-[11px] font-mono text-[#736c61]">
                        <span>Click tabs to inspect workflow</span>
                        <Link
                          to={isAuthenticated ? '/dashboard' : '/login'}
                          className="text-[#b83b24] hover:underline font-semibold inline-flex items-center gap-1"
                        >
                          <span>Try live</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= EDITORIAL MARQUEE ================= */}
        <div className="border-b border-[#dcd5c7] bg-[#efeae0]/80 py-3 overflow-hidden select-none">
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
            {/* Animated rule connecting the 3 columns on desktop */}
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
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: i * 0.12 }}
                  className="relative bg-white rounded-2xl border border-[#dcd5c7] p-6 sm:p-7 flex flex-col justify-between shadow-sm hover:border-[#b83b24]/60 transition-colors"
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
        <section id="features" className="border-y border-[#dcd5c7] bg-[#efeae0]/55 py-20 lg:py-24">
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
              {/* Feature 1 (Wide) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5 }}
                whileHover={{ y: -4 }}
                className="md:col-span-7 bg-white rounded-2xl border border-[#dcd5c7] p-7 flex flex-col justify-between"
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

              {/* Feature 2 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                whileHover={{ y: -4 }}
                className="md:col-span-5 bg-white rounded-2xl border border-[#dcd5c7] p-7 flex flex-col justify-between"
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

              {/* Feature 3 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.12 }}
                whileHover={{ y: -4 }}
                className="md:col-span-5 bg-white rounded-2xl border border-[#dcd5c7] p-7 flex flex-col justify-between"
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

              {/* Feature 4 (Wide) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.16 }}
                whileHover={{ y: -4 }}
                className="md:col-span-7 bg-white rounded-2xl border border-[#dcd5c7] p-7 flex flex-col justify-between"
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
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="rounded-3xl bg-[#141311] text-[#f7f4ed] p-8 sm:p-12 lg:p-14 border border-[#2c2a26] relative overflow-hidden"
          >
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
                  personal notes, and citation-first analysis together in one open, transparent
                  platform.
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
                    to={isAuthenticated ? '/dashboard' : '/login'}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#b83b24] hover:bg-[#cf472d] text-white font-semibold text-sm transition-colors"
                  >
                    <span>{isAuthenticated ? 'Go to Dashboard' : 'Sign in to Your Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  {!isAuthenticated && (
                    <Link
                      to="/register"
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#22201d] hover:bg-[#2c2a26] border border-[#383530] text-[#f7f4ed] font-semibold text-sm transition-colors"
                    >
                      <span>Create Aspirant Account</span>
                    </Link>
                  )}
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
      <footer className="border-t border-[#dcd5c7] bg-[#efeae0]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <BrandMark variant="light" />
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#57524a]">
            <Link to="/about" className="hover:text-[#141311] transition-colors">
              About
            </Link>
            <Link to="/login" className="hover:text-[#141311] transition-colors">
              Sign in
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
  );
};
