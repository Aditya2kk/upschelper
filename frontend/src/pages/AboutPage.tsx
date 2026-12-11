import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Feather,
  Lock,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { CreativeMotionCanvas } from '../components/CreativeMotionCanvas';
import { useAuthStore } from '../store/authStore';

const MISSION_CARDS = [
  {
    icon: Compass,
    title: 'Purpose-Built for UPSC CSE',
    body: 'UPSC NewsHub exists to bring discipline, calm, and focus back to civil services preparation — replacing scattered tabs with one intentional study desk.',
  },
  {
    icon: Feather,
    title: 'Clarity Over Noise',
    body: 'We believe serious aspirants deserve an uncluttered, distraction-free environment where daily current affairs and personal reading notes stay effortlessly organized.',
  },
  {
    icon: Lock,
    title: 'Private by Default',
    body: 'Every workspace stays strictly behind authenticated member access so your study journey, saved material, and personal library remain completely private.',
  },
];

export const AboutPage: React.FC = () => {
  const { isAuthenticated, sessionVerified } = useAuthStore();
  const canEnterWorkspace = isAuthenticated && sessionVerified;

  return (
    <div className="min-h-screen bg-[#0c0b0a] text-[#faf8f3] flex flex-col relative selection:bg-[#e56348]/30 selection:text-white">
      <CreativeMotionCanvas theme="vermilion" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <main className="flex-1">
          {/* Header */}
          <section className="border-b border-white/10">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-20">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[#9e9689] hover:text-[#f0c05a] transition-colors mb-8"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="space-y-5"
              >
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f0c05a] font-semibold">
                  About UPSC NewsHub
                </p>
                <h1 className="font-serif font-bold text-4xl sm:text-5xl leading-[1.08] tracking-tight text-[#faf8f3]">
                  A calm, modern sanctuary for <span className="italic kinetic-shimmer-text">Civil Services</span> preparation.
                </h1>
                <p className="text-base sm:text-lg text-[#a39c90] leading-relaxed max-w-3xl">
                  Preparing for the UPSC Civil Services Examination demands sustained focus every
                  single day. UPSC NewsHub was created to give aspirants a dedicated, private space
                  — free from social media noise — where serious reading and structured preparation
                  feel effortless.
                </p>
              </motion.div>
            </div>
          </section>

          {/* Mission Cards */}
          <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#faf8f3] mb-10">
              What Guides Us
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {MISSION_CARDS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="rounded-2xl bg-[#161412]/80 backdrop-blur-md border border-white/10 hover:border-[#f0c05a]/40 p-6 space-y-4 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#e56348]/20 to-[#f0c05a]/15 border border-[#f0c05a]/30 flex items-center justify-center text-[#f0c05a]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif font-bold text-xl text-[#faf8f3]">{item.title}</h3>
                    <p className="text-sm text-[#9e9689] leading-relaxed">{item.body}</p>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* Animated CTA Gate */}
          <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
            <div className="animated-beam-border rounded-3xl p-[1.5px]">
              <div className="relative z-10 rounded-[22.5px] bg-[#141311]/95 backdrop-blur-xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#f0c05a]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Member Access</span>
                  </div>
                  <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#faf8f3]">
                    Ready to step inside?
                  </h2>
                  <p className="text-sm text-[#9e9689]">
                    Sign in to your account or create a free profile in under a minute.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    to={canEnterWorkspace ? '/dashboard' : '/login'}
                    className="btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#b83b24] to-[#df5b3d] text-white text-sm font-semibold shadow-lg"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{canEnterWorkspace ? 'Open Workspace' : 'Login'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  {!canEnterWorkspace && (
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#faf8f3] text-sm font-semibold transition-colors"
                    >
                      <span>Create Account</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};
