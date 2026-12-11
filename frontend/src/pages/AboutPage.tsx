import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Database,
  FileSearch,
  Lock,
  Newspaper,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { AnimatedEditorialBackdrop } from '../components/AnimatedEditorialBackdrop';
import { useAuthStore } from '../store/authStore';

const PRINCIPLES = [
  {
    icon: FileSearch,
    title: 'Citations before eloquence',
    body: 'Every document query retrieves passages strictly from your indexed PDF using whole-word and domain-synonym scoring. When a topic is not reported in the edition, the system explicitly states so instead of fabricating an answer.',
  },
  {
    icon: Newspaper,
    title: 'Built around the daily reading ritual',
    body: 'Serious UPSC preparation revolves around consistent daily reading — The Hindu, The Indian Express, PIB releases, and structured GS revision notes. The workspace keeps archives, feeds, and personal PDFs side by side.',
  },
  {
    icon: Lock,
    title: 'Security & privacy by default',
    body: 'Fail-fast startup secret validation, short-lived JWT access tokens, one-time rotating SHA-256-hashed refresh tokens, per-IP login/register rate limiting, strict PDF magic-byte validation, and role-protected admin endpoints.',
  },
];

const ARCHITECTURE_STACK = [
  {
    layer: 'Frontend',
    tech: 'React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Zustand',
    role: 'Editorial landing experience, PDF archive viewer, GS news reader, and interactive RAG workspace.',
  },
  {
    layer: 'Backend API',
    tech: 'Spring Boot 3.3, Java 17, Spring Security (JWT), Spring Data JPA, PDFBox',
    role: 'Authentication, rotating refresh tokens, PDF upload validation, async 400-word/50-overlap chunking, and RAG synthesis.',
  },
  {
    layer: 'Data & Migrations',
    tech: 'PostgreSQL 16 (pgvector-ready), Flyway Migrations (V1–V5)',
    role: 'Stores users, hashed refresh tokens, uploaded documents, page-indexed text chunks, feedback, and login audits.',
  },
  {
    layer: 'OCR & Ingestion',
    tech: 'Node.js MTProto sync service + Batch OCR fallback',
    role: 'Keeps daily newspaper archives deduplicated and extracts readable text from scanned or font-scrambled e-papers.',
  },
];

export const AboutPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen bg-[#f7f4ed] text-[#141311] flex flex-col relative">
      <AnimatedEditorialBackdrop accent="vermilion" />
      <div className="relative z-10 flex flex-col min-h-screen">
      <PublicNavbar />

      <main className="flex-1">
        {/* Header */}
        <section className="border-b border-[#dcd5c7]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-14 lg:pt-16 lg:pb-20">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-[#57524a] hover:text-[#b83b24] transition-colors mb-8"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Landing Page</span>
            </Link>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-5"
            >
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b83b24] font-semibold">
                About UPSC NewsHub
              </p>
              <h1 className="font-serif font-bold text-4xl sm:text-5xl leading-[1.08] tracking-tight text-[#141311]">
                A verifiable research workspace engineered for UPSC CSE aspirants.
              </h1>
              <p className="text-base sm:text-lg text-[#4a453d] leading-relaxed max-w-3xl">
                UPSC NewsHub was built to solve a simple, recurring problem in civil services
                preparation: turning dense daily newspapers and personal PDF notes into trustworthy,
                syllabus-aligned revision material — without hallucinations, scattered tabs, or
                unverified summaries.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Core Principles */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#141311] mb-10">
            Design &amp; Research Principles
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRINCIPLES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  className="bg-white rounded-2xl border border-[#dcd5c7] p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#f4f0e6] border border-[#e0d9cb] flex items-center justify-center text-[#b83b24]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-xl text-[#141311]">{item.title}</h3>
                  <p className="text-sm text-[#4a453d] leading-relaxed">{item.body}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Under the Hood / Architecture */}
        <section className="border-y border-[#dcd5c7] bg-[#efeae0]/55 py-16 lg:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#b83b24] font-semibold mb-2">
              <Server className="w-3.5 h-3.5" />
              <span>Under the Hood</span>
            </div>
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#141311] mb-8">
              Transparent Full-Stack Architecture
            </h2>

            <div className="divide-y divide-[#dcd5c7] bg-white rounded-2xl border border-[#dcd5c7] overflow-hidden">
              {ARCHITECTURE_STACK.map((row) => (
                <div
                  key={row.layer}
                  className="p-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
                >
                  <div className="md:col-span-3">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#b83b24]">
                      {row.layer}
                    </span>
                  </div>
                  <div className="md:col-span-4">
                    <p className="text-sm font-semibold text-[#141311]">{row.tech}</p>
                  </div>
                  <div className="md:col-span-5">
                    <p className="text-sm text-[#4a453d] leading-relaxed">{row.role}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-[#dcd5c7] p-4 flex items-center gap-3">
                <BookOpenCheck className="w-5 h-5 text-[#1b4d3e] shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold text-[#141311]">Grounded Retrieval</p>
                  <p className="text-[#6d665c]">400w chunks · 50w overlap · Page citations</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-[#dcd5c7] p-4 flex items-center gap-3">
                <Database className="w-5 h-5 text-[#1b4d3e] shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold text-[#141311]">Verified Migrations</p>
                  <p className="text-[#6d665c]">Flyway V1–V5 tested via Testcontainers</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-[#dcd5c7] p-4 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-[#1b4d3e] shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold text-[#141311]">Tested &amp; Scanned CI</p>
                  <p className="text-[#6d665c]">JUnit 5, JaCoCo, ESLint 9, gitleaks</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
          <div className="rounded-2xl bg-[#141311] text-[#f7f4ed] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="font-serif font-bold text-2xl sm:text-3xl">
                Ready to try the workspace?
              </h2>
              <p className="text-sm text-[#b8b1a5] mt-1.5">
                Sign in with an existing account or create a free aspirant account in seconds.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#b83b24] hover:bg-[#cf472d] text-white text-sm font-semibold transition-colors"
              >
                <span>{isAuthenticated ? 'Open Workspace' : 'Sign in'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#22201d] hover:bg-[#2c2a26] border border-[#383530] text-[#f7f4ed] text-sm font-semibold transition-colors"
                >
                  <span>Create Account</span>
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>
      </div>
    </div>
  );
};
