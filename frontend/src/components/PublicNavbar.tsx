import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LogIn, Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useAuthStore } from '../store/authStore';

export const PublicNavbar: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'How it works', to: '/#workflow' },
    { label: 'Features', to: '/#features' },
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
          ? 'bg-[#f7f4ed]/95 backdrop-blur-xl border-b border-[#cfc7b8] shadow-[0_8px_28px_-14px_rgba(20,19,17,0.18)]'
          : 'bg-[#f7f4ed]/85 backdrop-blur-md border-b border-[#dcd5c7]'
      }`}
    >
      {/* Subtle broadsheet dateline */}
      <div className="hidden md:block border-b border-[#e5dfd2] bg-[#efeae0]/70">
        <div className="max-w-7xl mx-auto px-6 py-1.5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#6d665c]">
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#b83b24] animate-pulse" />
            NEW DELHI · {todayLabel}
          </span>
          <span>UPSC CSE CURRENT AFFAIRS &amp; DOCUMENT-GROUNDED RESEARCH</span>
        </div>
      </div>

      {/* Main Nav Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="focus:outline-none">
          <BrandMark variant="light" />
        </Link>

        {/* Desktop Links with animated active underline */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1 text-sm font-medium transition-colors ${
                  active ? 'text-[#b83b24] font-semibold' : 'text-[#4a453d] hover:text-[#141311]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="public-nav-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#b83b24] rounded-full"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions: ALWAYS include clear Login + primary CTA */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            to="/login"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${
              location.pathname === '/login'
                ? 'bg-[#b83b24] text-white border-[#b83b24]'
                : 'border-[#cbc3b4] bg-white/80 text-[#141311] hover:border-[#141311] hover:bg-white'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Login</span>
          </Link>

          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#141311] text-[#f7f4ed] hover:bg-[#b83b24] transition-colors shadow-sm"
            >
              <span>Workspace</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <Link
              to="/register"
              className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#141311] text-[#f7f4ed] hover:bg-[#b83b24] transition-colors shadow-sm"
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
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#141311] text-[#f7f4ed]"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-lg text-[#141311] hover:bg-[#e8e2d5] transition-colors"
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
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-[#dcd5c7] bg-[#f7f4ed]"
          >
            <div className="px-4 py-4 space-y-1.5">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-[#141311] hover:bg-[#ebe5d8]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-3 mt-2 border-t border-[#dcd5c7] flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#141311] text-[#141311]"
                >
                  Login
                </Link>
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#b83b24] text-white"
                  >
                    Open Workspace
                  </Link>
                ) : (
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#b83b24] text-white"
                  >
                    Create Account
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
