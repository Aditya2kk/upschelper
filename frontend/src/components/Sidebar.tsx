import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Newspaper,
  BookOpen,
  Bookmark,
  FileText,
  Shield,
  Flame,
  Globe,
  Cpu,
  TrendingUp,
  Leaf,
  ShieldAlert,
  GraduationCap,
  MessageSquarePlus,
  Bug,
  FileSearch,
  Info,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { FeedbackModal } from './FeedbackModal';
import { BrandMark } from './BrandMark';

export const Sidebar: React.FC = () => {
  const { user } = useAuthStore();
  const location = useLocation();
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const mainNavItems = [
    { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { label: "Today's News", path: '/news', icon: Flame, badge: 'LIVE' },
    { label: 'Newspapers', path: '/newspapers', icon: Newspaper },
    { label: 'UPSC Hub', path: '/upsc', icon: GraduationCap },
    { label: 'Document Research', path: '/ai/research', icon: FileSearch, highlight: true },
    { label: 'My Documents', path: '/documents', icon: FileText },
    { label: 'Saved Material', path: '/saved', icon: Bookmark },
    { label: 'Feedback', path: '/feedback', icon: MessageSquarePlus },
  ];

  const categoryItems = [
    { label: 'Polity & Governance', category: 'POLITY', icon: Shield, color: 'text-[#d4a044]' },
    { label: 'Economy', category: 'ECONOMY', icon: TrendingUp, color: 'text-[#e06d53]' },
    { label: 'Environment', category: 'ENVIRONMENT', icon: Leaf, color: 'text-emerald-400' },
    { label: 'Science & Tech', category: 'SCIENCE_TECH', icon: Cpu, color: 'text-sky-400' },
    { label: 'Geopolitics & IR', category: 'GEOPOLITICS', icon: Globe, color: 'text-amber-300' },
  ];

  return (
    <>
      <aside className="w-64 bg-[#151412] border-r border-[#282622] flex flex-col h-screen sticky top-0 shrink-0">
        {/* Brand Header (links back to Landing Page) */}
        <div className="p-5 border-b border-[#282622]">
          <Link to="/" className="block focus:outline-none">
            <BrandMark variant="dark" />
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <p className="px-3 font-mono text-[10px] font-semibold text-[#7d766b] uppercase tracking-[0.16em] mb-2">
              Workspace
            </p>
            <nav className="space-y-0.5">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive: navActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-sm transition-colors group ${
                        navActive
                          ? 'bg-[#23201d] text-[#f2efe9] border border-[#3a352f]'
                          : item.highlight
                          ? 'text-[#e5b967] hover:bg-[#221f1b] border border-transparent hover:border-[#38322a]'
                          : 'text-[#a39c90] hover:text-[#f2efe9] hover:bg-[#1e1c19] border border-transparent'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 ${
                          isActive
                            ? 'text-[#e06d53]'
                            : item.highlight
                            ? 'text-[#e5b967]'
                            : 'text-[#7d766b] group-hover:text-[#c7c0b4]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 font-mono text-[9.5px] font-semibold tracking-wider uppercase rounded bg-[#b83b24]/20 text-[#e87962] border border-[#b83b24]/35">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Categories */}
          <div>
            <p className="px-3 font-mono text-[10px] font-semibold text-[#7d766b] uppercase tracking-[0.16em] mb-2">
              GS Subjects
            </p>
            <nav className="space-y-0.5">
              {categoryItems.map((cat) => {
                const Icon = cat.icon;
                return (
                  <NavLink
                    key={cat.category}
                    to={`/news?category=${cat.category}`}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#9c9487] hover:text-[#f2efe9] hover:bg-[#1e1c19] transition-colors"
                  >
                    <Icon className={`w-4 h-4 ${cat.color}`} />
                    <span className="truncate">{cat.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Support & About */}
          <div>
            <p className="px-3 font-mono text-[10px] font-semibold text-[#7d766b] uppercase tracking-[0.16em] mb-2">
              Platform
            </p>
            <div className="space-y-1">
              <Link
                to="/about"
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#9c9487] hover:text-[#f2efe9] hover:bg-[#1e1c19] transition-colors"
              >
                <Info className="w-4 h-4 text-[#7d766b]" />
                <span>About UPSC NewsHub</span>
              </Link>
              <button
                onClick={() => setIsFeedbackOpen(true)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#c7c0b4] hover:text-[#f2efe9] bg-[#1c1a17] hover:bg-[#24211e] border border-[#2d2a25] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#d4a044]" />
                  <span>Report Glitch / Feedback</span>
                </div>
                <Bug className="w-3.5 h-3.5 text-[#e06d53]" />
              </button>
            </div>
          </div>

          {/* Admin section if ADMIN role */}
          {user?.role === 'ADMIN' && (
            <div>
              <p className="px-3 font-mono text-[10px] font-semibold text-[#d4a044] uppercase tracking-[0.16em] mb-2">
                Admin Operations
              </p>
              <NavLink
                to="/admin"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#f0c975] bg-[#d4a044]/10 border border-[#d4a044]/25 hover:bg-[#d4a044]/15 transition-colors"
              >
                <ShieldAlert className="w-4 h-4 text-[#d4a044]" />
                <span>Admin Console</span>
              </NavLink>
            </div>
          )}
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-[#282622] bg-[#111110]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#23201d] border border-[#38342e] flex items-center justify-center font-serif font-bold text-sm text-[#e5b967] shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#f2efe9] truncate">{user?.name || 'UPSC Aspirant'}</p>
              <p className="text-xs text-[#7d766b] truncate">{user?.email || ''}</p>
            </div>
          </div>
        </div>
      </aside>

      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </>
  );
};
