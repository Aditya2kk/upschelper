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
    { label: 'Story', to: '/#story' },
    { label: 'About', to: '/about' },
  ];

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/' && !location.hash;
    if (to.startsWith('/#')) return location.pathname === '/' && location.hash === to.slice(1);
    return location.pathname === to;
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-[#FBFBF8]/95 backdrop-blur-md border-b-2 border-[#18181B] shadow-[0_6px_0_rgba(24,24,27,0.06)]'
          : 'bg-[#FBFBF8]/90 backdrop-blur-sm border-b border-[#18181B]/15'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[70px] flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="focus:outline-none">
          <BrandMark variant="light" />
        </Link>

        {/* Center Navigation Links with crisp cobalt ink underline */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1.5 text-sm font-semibold transition-colors ${
                  active ? 'text-[#1E3A8A]' : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="public-nav-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] bg-[#EA580C] rounded-full"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions: Always-visible tactile Login + Sign Up */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/login"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold border-2 border-[#18181B] transition-all ${
              location.pathname === '/login'
                ? 'bg-[#1E3A8A] text-white shadow-[3px_3px_0px_#18181B]'
                : 'bg-white text-[#18181B] shadow-[3px_3px_0px_#18181B] hover:-translate-y-0.5 hover:bg-[#F2EFE8]'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Login</span>
          </Link>

          <Link
            to={canEnterWorkspace ? '/dashboard' : '/register'}
            className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold bg-[#EA580C] text-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:-translate-y-0.5 hover:bg-[#DC4C06] transition-all"
          >
            <span>{canEnterWorkspace ? 'Workspace' : 'Sign Up'}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Mobile Quick Login + Menu Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1E3A8A] text-white border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B]"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-lg text-[#18181B] hover:bg-[#F2EFE8] transition-colors"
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
            className="md:hidden overflow-hidden border-t-2 border-[#18181B] bg-[#FBFBF8]"
          >
            <div className="px-4 py-4 space-y-1.5">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#18181B] hover:bg-[#F2EFE8]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-3 mt-2 border-t border-[#18181B]/15 flex flex-col gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-bold bg-white border-2 border-[#18181B] text-[#18181B] shadow-[3px_3px_0px_#18181B]"
                >
                  Login
                </Link>
                <Link
                  to={canEnterWorkspace ? '/dashboard' : '/register'}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-bold bg-[#EA580C] border-2 border-[#18181B] text-white shadow-[3px_3px_0px_#18181B]"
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
