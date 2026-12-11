import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Compass,
  Lock,
  LogIn,
} from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { EditorialMotionBackdrop } from '../components/EditorialMotionBackdrop';
import { useAuthStore } from '../store/authStore';

const MISSION_CARDS = [
  {
    icon: Compass,
    title: 'Built Around Daily Discipline',
    body: 'UPSC Civil Services preparation is won through steady daily focus. UPSC NewsHub is intentionally quiet so you can read, think, and revise without noise.',
    accent: 'bg-[#1E3A8A] text-white',
  },
  {
    icon: BookMarked,
    title: 'A Clean Front Door',
    body: 'We keep the outside simple and welcoming. Every personal study tool and preparation resource lives neatly organized inside your member desk.',
    accent: 'bg-[#EA580C] text-white',
  },
  {
    icon: Lock,
    title: 'Private Member Sanctuary',
    body: 'Protected behind verified authentication so your study sessions, saved materials, and personal documents belong strictly to you.',
    accent: 'bg-[#14532D] text-white',
  },
];

export const AboutPage: React.FC = () => {
  const { isAuthenticated, sessionVerified } = useAuthStore();
  const canEnterWorkspace = isAuthenticated && sessionVerified;

  return (
    <div className="min-h-screen bg-[#FBFBF8] text-[#18181B] flex flex-col relative selection:bg-[#1E3A8A] selection:text-white">
      <EditorialMotionBackdrop accent="cobalt" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <main className="flex-1">
          {/* Header */}
          <section className="border-b-2 border-[#18181B]/12">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-20">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#52525B] hover:text-[#1E3A8A] transition-colors mb-8"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-5"
              >
                <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#EA580C]">
                  About UPSC NewsHub
                </p>
                <h1 className="font-serif font-bold text-4xl sm:text-5xl leading-[1.08] tracking-tight text-[#18181B]">
                  A calm reading desk crafted for{' '}
                  <span className="relative inline-block italic text-[#1E3A8A]">
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      style={{ originX: 0 }}
                      className="absolute left-0 right-0 bottom-1 h-3.5 bg-[#FED7AA] -z-10 rounded-sm"
                      aria-hidden="true"
                    />
                    Civil Services
                  </span>{' '}
                  aspirants.
                </h1>
                <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed max-w-3xl">
                  Preparing for UPSC CSE demands clarity and consistency. UPSC NewsHub was built to
                  replace cluttered channels and endless browser tabs with one peaceful, private
                  workspace dedicated entirely to focused preparation.
                </p>
              </motion.div>
            </div>
          </section>

          {/* Mission Cards */}
          <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#18181B] mb-10">
              Our Principles
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {MISSION_CARDS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.45, delay: idx * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-2xl border-2 border-[#18181B] shadow-[6px_6px_0px_#18181B] p-6 space-y-4 transition-transform"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl border-2 border-[#18181B] flex items-center justify-center ${item.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif font-bold text-xl text-[#18181B]">{item.title}</h3>
                    <p className="text-sm text-[#52525B] leading-relaxed">{item.body}</p>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* Bottom CTA */}
          <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
            <div className="rounded-3xl bg-[#1E3A8A] text-[#FBFBF8] border-2 border-[#18181B] shadow-[9px_9px_0px_#18181B] p-8 sm:p-11 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <h2 className="font-serif font-bold text-2xl sm:text-3xl">
                  Ready to enter your desk?
                </h2>
                <p className="text-sm text-[#DBEAFE]">
                  Sign in with your existing account or create a free aspirant account.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to={canEnterWorkspace ? '/dashboard' : '/login'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#DC4C06] text-white text-sm font-bold border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] hover:-translate-y-0.5 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{canEnterWorkspace ? 'Open Workspace' : 'Login'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {!canEnterWorkspace && (
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FBFBF8] hover:bg-[#F2EFE8] text-[#18181B] text-sm font-bold border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] hover:-translate-y-0.5 transition-all"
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
