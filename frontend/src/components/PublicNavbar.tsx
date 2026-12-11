import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useAuthStore } from '../store/authStore';

export const PublicNavbar: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <header className="sticky top-0 z-50 bg-[#f7f4ed]/92 backdrop-blur-md border-b border-[#dcd5c7]">
      {/* Subtle broadsheet dateline */}
      <div className="hidden md:block border-b border-[#e5dfd2] bg-[#efeae0]/70">
        <div className="max-w-7xl mx-auto px-6 py-1.5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#6d665c]">
          <span>NEW DELHI · {todayLabel}</span>
          <span>UPSC CSE CURRENT AFFAIRS &amp; DOCUMENT-GROUNDED RESEARCH</span>
        </div>
      </div>

      {/* Main Nav Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="focus:outline-none">
          <BrandMark variant="light" />
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`text-sm font-medium transition-colors ${
                isActive(item.to)
                  ? 'text-[#b83b24] font-semibold'
                  : 'text-[#4a453d] hover:text-[#141311]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#141311] text-[#f7f4ed] hover:bg-[#b83b24] transition-colors"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-[#141311] hover:bg-[#e8e2d5] transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#141311] text-[#f7f4ed] hover:bg-[#b83b24] transition-colors"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-[#141311] hover:bg-[#e8e2d5] transition-colors"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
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
            <div className="px-4 py-4 space-y-2">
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
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#141311] text-[#f7f4ed]"
                  >
                    Open Workspace
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#141311] text-[#141311]"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#b83b24] text-white"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
