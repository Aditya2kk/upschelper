import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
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
    <div className="min-h-screen bg-[#FBFBF8] text-[#18181B] flex flex-col overflow-x-hidden relative selection:bg-[#1E3A8A] selection:text-white">
      {/* Subtle daylight editorial ruled paper lines matching Landing & Login */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.42] z-0"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, rgba(24, 24, 27, 0.04) 1px, transparent 1px)',
          backgroundSize: '100% 36px',
        }}
        aria-hidden="true"
      />

      {/* Unified Top Navigation Bar (replaces left sidebar) */}
      <TopNav />

      {/* Main Content Workspace */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 pb-20 lg:pb-8">
        <main className="workspace-editorial flex-1 px-3 sm:px-6 lg:px-8 py-5 sm:py-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Tactile Swiss-Editorial Feedback Pill (Bottom-Right) */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-8 z-40">
        <button
          type="button"
          onClick={() => setIsFeedbackOpen(true)}
          className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#EA580C] text-[#18181B] hover:text-white text-xs font-bold border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] hover:-translate-y-0.5 transition-all"
        >
          <MessageSquarePlus className="w-4 h-4 text-[#EA580C] group-hover:text-white transition-colors" />
          <span className="hidden sm:inline">Feedback</span>
        </button>
      </div>

      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />

      {/* Daylight Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#FBFBF8]/95 border-t-2 border-[#18181B] backdrop-blur-md z-40 flex items-center justify-around px-2">
        {mobileNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-[#1E3A8A] font-bold' : 'text-[#71717A] hover:text-[#18181B]'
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
