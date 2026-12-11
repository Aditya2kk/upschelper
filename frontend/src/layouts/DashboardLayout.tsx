import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sidebar } from '../components/Sidebar';
import { TopNav } from '../components/TopNav';
import { LayoutDashboard, Newspaper, Flame, GraduationCap, MessageSquarePlus } from 'lucide-react';
import { FeedbackModal } from '../components/FeedbackModal';

export const DashboardLayout: React.FC = () => {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const location = useLocation();

  const mobileNav = [
    { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { label: 'News', path: '/news', icon: Flame },
    { label: 'Papers', path: '/newspapers', icon: Newspaper },
    { label: 'UPSC', path: '/upsc', icon: GraduationCap },
    { label: 'Feedback', path: '/feedback', icon: MessageSquarePlus },
  ];

  return (
    <div className="min-h-screen bg-[#111110] text-[#f2efe9] flex overflow-x-hidden relative">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Main Content Body */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        <TopNav />
        <main className="flex-1 p-3 sm:p-6 md:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Restrained Feedback Pill (Bottom-Right) */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-8 z-40">
        <button
          onClick={() => setIsFeedbackOpen(true)}
          className="group flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1f1d1a] hover:bg-[#b83b24] text-[#f2efe9] text-xs font-semibold shadow-xl border border-[#3a352f] hover:border-[#b83b24] transition-colors"
        >
          <MessageSquarePlus className="w-4 h-4 text-[#e5b967] group-hover:text-white transition-colors" />
          <span className="hidden sm:inline">Feedback</span>
        </button>
      </div>

      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#151412]/95 border-t border-[#282622] backdrop-blur-md z-40 flex items-center justify-around px-2">
        {mobileNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#e06d53] font-semibold' : 'text-[#7d766b] hover:text-[#d4cec3]'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
};
