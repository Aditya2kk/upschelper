import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LogIn, Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useAuthStore } from '../store/authStore';

export const PublicNavbar: React.FC = () => {
  const { isAuthenticated, sessionVerified } = useAuthStore();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const canEnterWorkspace = isAuthenticated && sessionVerified;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Vision', to: '/#vision' },
    { label: 'About', to: '/about' },
  ];

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/' && !location.hash;
    if (to.startsWith('/#')) return location.pathname === '/' && location.hash === to.slice(1);
    return location.pathname === to;
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0e0d0c]/88 backdrop-blur-xl border-b border-white/12 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.65)]'
          : 'bg-[#0e0d0c]/55 backdrop-blur-md border-b border-white/[0.07]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[70px] flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="focus:outline-none group">
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
            <BrandMark variant="dark" />
          </motion.div>
        </Link>

        {/* Center Navigation Links with spring animated underline */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1.5 text-sm font-medium transition-colors ${
                  active ? 'text-[#faf8f3] font-semibold' : 'text-[#a39c90] hover:text-[#faf8f3]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="public-nav-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#e56348] to-[#f0c05a]"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions: Always-visible Login + primary CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/login"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
              location.pathname === '/login'
                ? 'bg-[#e56348]/20 text-[#faf8f3] border-[#e56348]/60 shadow-[0_0_20px_-6px_rgba(229,99,72,0.7)]'
                : 'border-white/15 bg-white/[0.04] text-[#f3efe6] hover:border-[#f0c05a]/60 hover:bg-white/[0.08]'
            }`}
          >
            <LogIn className="w-4 h-4 text-[#f0c05a]" />
            <span>Login</span>
          </Link>

          {canEnterWorkspace ? (
            <Link
              to="/dashboard"
              className="btn-sheen group inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#b83b24] to-[#d95338] text-white shadow-[0_8px_24px_-8px_rgba(229,99,72,0.7)] hover:brightness-110 transition-all"
            >
              <span>Workspace</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <Link
              to="/register"
              className="btn-sheen group inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#b83b24] to-[#d95338] text-white shadow-[0_8px_24px_-8px_rgba(229,99,72,0.7)] hover:brightness-110 transition-all"
            >
              <span>Sign Up</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>

        {/* Mobile Quick Login + Menu Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#b83b24] to-[#d95338] text-white shadow-sm"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-lg text-[#f3efe6] hover:bg-white/10 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="md:hidden overflow-hidden border-t border-white/10 bg-[#121110]/95 backdrop-blur-xl"
          >
            <div className="px-4 py-4 space-y-1.5">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#e6e0d4] hover:bg-white/10"
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold border border-white/20 text-[#faf8f3]"
                >
                  Login
                </Link>
                <Link
                  to={canEnterWorkspace ? '/dashboard' : '/register'}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#b83b24] to-[#d95338] text-white"
                >
                  {canEnterWorkspace ? 'Open Workspace' : 'Create Account'}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
