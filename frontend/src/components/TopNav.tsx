import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Bell,
  LogOut,
  Bookmark,
  Newspaper,
  Flame,
  FileText,
  Trash2,
  MessageSquare,
  Info,
  Menu,
  X,
  ShieldAlert,
  LayoutDashboard,
  GraduationCap,
  FileSearch,
  MessageSquarePlus,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { FeedbackModal } from './FeedbackModal';
import { BrandMark } from './BrandMark';

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'NEWSPAPER' | 'NEWS' | 'FEATURE' | 'AI';
  unread: boolean;
  actionUrl?: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Daily Newspapers Synced',
    description: 'Latest broadsheet editions are available in your newspaper archive.',
    time: 'Today · 6:30 AM',
    type: 'NEWSPAPER',
    unread: true,
    actionUrl: '/newspapers',
  },
  {
    id: 'notif-2',
    title: "Today's UPSC Current Affairs Live",
    description: 'Curated GS-I to GS-IV briefings added with Prelims & Mains pointers.',
    time: 'Today · 8:00 AM',
    type: 'NEWS',
    unread: true,
    actionUrl: '/news',
  },
  {
    id: 'notif-3',
    title: 'In-Depth Article Reader Ready',
    description: 'Open any briefing to inspect syllabus mapping, key facts, and practice prompts.',
    time: 'Yesterday',
    type: 'FEATURE',
    unread: true,
    actionUrl: '/news',
  },
  {
    id: 'notif-4',
    title: 'Document Grounded RAG Ready',
    description: 'Upload PDF notes or newspapers (up to 50 MB) to extract exact page citations.',
    time: '2 days ago',
    type: 'AI',
    unread: false,
    actionUrl: '/documents',
  },
];

export const TopNav: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const navItems = [
    { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { label: 'News', path: '/news', icon: Flame },
    { label: 'Papers', path: '/newspapers', icon: Newspaper },
    { label: 'UPSC Hub', path: '/upsc', icon: GraduationCap },
    { label: 'Research', path: '/ai/research', icon: FileSearch },
    { label: 'Docs', path: '/documents', icon: FileText },
    { label: 'Saved', path: '/saved', icon: Bookmark },
  ];

  const isRouteActive = (path: string) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      setIsMobileMenuOpen(false);
      navigate(`/ai/research?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleNotificationClick = (item: NotificationItem) => {
    setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)));
    setIsNotifOpen(false);
    if (item.actionUrl) {
      navigate(item.actionUrl);
    }
  };

  const getNotifIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'NEWSPAPER':
        return <Newspaper className="w-4 h-4 text-[#1E3A8A]" />;
      case 'NEWS':
        return <Flame className="w-4 h-4 text-[#EA580C]" />;
      case 'FEATURE':
        return <Info className="w-4 h-4 text-[#14532D]" />;
      case 'AI':
        return <FileText className="w-4 h-4 text-[#18181B]" />;
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#FBFBF8]/95 backdrop-blur-md border-b-2 border-[#18181B] shadow-[0_6px_0_rgba(24,24,27,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[70px] flex items-center justify-between gap-3">
          {/* Brand (links to User Home Dashboard) */}
          <Link to="/dashboard" className="focus:outline-none shrink-0">
            <BrandMark variant="light" />
          </Link>

          {/* Center Horizontal Workspace Navigation Bar (replaces side panel) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`relative px-3 py-2 rounded-lg text-xs xl:text-sm font-semibold transition-colors ${
                    active
                      ? 'text-[#1E3A8A]'
                      : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F2EFE8]/80'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="workspace-nav-underline"
                      className="absolute left-2.5 right-2.5 -bottom-[1px] h-[2.5px] bg-[#EA580C] rounded-full"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    />
                  )}
                </NavLink>
              );
            })}

            {user?.role === 'ADMIN' && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border-2 border-[#18181B] transition-all ${
                    isActive
                      ? 'bg-[#14532D] text-white shadow-[2px_2px_0px_#18181B]'
                      : 'bg-[#F0FDF4] text-[#14532D] hover:bg-[#14532D] hover:text-white'
                  }`
                }
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Admin</span>
              </NavLink>
            )}
          </nav>

          {/* Right Controls: Search Toggle, Notifications, Profile, Mobile Drawer */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Search Toggle */}
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen((prev) => !prev);
                setIsNotifOpen(false);
                setIsProfileOpen(false);
              }}
              className={`p-2 rounded-lg border-2 border-[#18181B] transition-all ${
                isSearchOpen
                  ? 'bg-[#1E3A8A] text-white shadow-[2px_2px_0px_#18181B]'
                  : 'bg-white text-[#18181B] hover:bg-[#F2EFE8] shadow-[2px_2px_0px_#18181B]'
              }`}
              title="Search & Research"
              aria-label="Toggle search"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Notifications Button & Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsNotifOpen((prev) => !prev);
                  setIsProfileOpen(false);
                  setIsSearchOpen(false);
                }}
                className={`p-2 rounded-lg border-2 border-[#18181B] transition-all relative ${
                  isNotifOpen
                    ? 'bg-[#EA580C] text-white shadow-[2px_2px_0px_#18181B]'
                    : 'bg-white text-[#18181B] hover:bg-[#F2EFE8] shadow-[2px_2px_0px_#18181B]'
                }`}
                title="Briefing Alerts"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C] border-2 border-white absolute -top-1 -right-1" />
                )}
              </button>

              {isNotifOpen &&
                createPortal(
                  <>
                    <div
                      className="fixed inset-0 z-[999980] bg-black/20"
                      onClick={() => setIsNotifOpen(false)}
                    />
                    <div
                      className="fixed top-[76px] right-3 sm:right-6 w-[calc(100vw-1.5rem)] sm:w-96 max-w-sm rounded-2xl bg-white border-2 border-[#18181B] shadow-[8px_8px_0px_#18181B] z-[999999] overflow-hidden text-[#18181B]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="px-4 py-3 border-b-2 border-[#18181B]/12 flex items-center justify-between bg-[#FBFBF8]">
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-sm font-bold text-[#18181B]">Briefing Alerts</h3>
                          {unreadCount > 0 && (
                            <span className="px-2 py-0.5 font-mono text-[10px] font-bold rounded bg-[#EA580C] text-white">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-[11px] font-bold text-[#1E3A8A] hover:text-[#EA580C]"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-[#18181B]/10">
                        {notifications.length > 0 ? (
                          notifications.map((item) => (
                            <div
                              key={item.id}
                              onClick={() => handleNotificationClick(item)}
                              className={`p-3.5 hover:bg-[#F2EFE8] cursor-pointer transition-colors flex items-start gap-3 ${
                                item.unread ? 'bg-[#EFF6FF]/60' : 'bg-white'
                              }`}
                            >
                              <div className="p-2 rounded-lg bg-[#FBFBF8] border border-[#18181B]/20 shrink-0 mt-0.5">
                                {getNotifIcon(item.type)}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <h4 className="text-xs font-bold truncate text-[#18181B]">
                                    {item.title}
                                  </h4>
                                  <span className="font-mono text-[10px] text-[#71717A] shrink-0">
                                    {item.time}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#52525B] mt-0.5 leading-relaxed line-clamp-2">
                                  {item.description}
                                </p>
                              </div>

                              {item.unread && (
                                <span className="w-2 h-2 rounded-full bg-[#EA580C] shrink-0 mt-1.5" />
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="py-8 text-center text-[#71717A] text-xs font-medium">
                            No new notifications
                          </div>
                        )}
                      </div>

                      {notifications.length > 0 && (
                        <div className="px-4 py-2.5 border-t border-[#18181B]/12 bg-[#FBFBF8] flex items-center justify-between text-[11px] text-[#52525B]">
                          <span className="font-mono">Daily edition updates</span>
                          <button
                            type="button"
                            onClick={handleClearAll}
                            className="hover:text-[#DC2626] font-semibold transition-colors flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Clear all</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </>,
                  document.body
                )}
            </div>

            {/* User Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen((prev) => !prev);
                  setIsNotifOpen(false);
                  setIsSearchOpen(false);
                }}
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-lg bg-white hover:bg-[#F2EFE8] border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] transition-all"
              >
                <div className="w-7 h-7 rounded-md bg-[#1E3A8A] flex items-center justify-center font-serif text-xs font-bold text-white">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden xl:inline text-xs font-bold text-[#18181B] max-w-[96px] truncate">
                  {user?.name?.split(' ')[0] || 'Aspirant'}
                </span>
              </button>

              {isProfileOpen &&
                createPortal(
                  <>
                    <div
                      className="fixed inset-0 z-[999980] bg-black/15"
                      onClick={() => setIsProfileOpen(false)}
                    />
                    <div
                      className="fixed top-[76px] right-3 sm:right-6 w-60 max-w-[calc(100vw-2rem)] bg-white border-2 border-[#18181B] rounded-2xl shadow-[8px_8px_0px_#18181B] py-2 z-[999999] text-[#18181B]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="px-4 py-3 border-b border-[#18181B]/12 bg-[#FBFBF8] rounded-t-xl">
                        <p className="text-sm font-bold text-[#18181B] truncate">{user?.name}</p>
                        <p className="text-xs text-[#52525B] truncate">{user?.email}</p>
                        <span
                          className={`inline-block mt-1.5 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase rounded border ${
                            user?.role === 'ADMIN'
                              ? 'bg-[#F0FDF4] text-[#14532D] border-[#14532D]/40'
                              : 'bg-[#EFF6FF] text-[#1E3A8A] border-[#1E3A8A]/30'
                          }`}
                        >
                          {user?.role}
                        </span>
                      </div>

                      <div className="py-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate('/saved');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#F2EFE8] transition-colors"
                        >
                          <Bookmark className="w-3.5 h-3.5 text-[#1E3A8A]" />
                          <span>Saved Material</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate('/feedback');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#F2EFE8] transition-colors"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5 text-[#EA580C]" />
                          <span>Feedback Page</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            setIsFeedbackOpen(true);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#F2EFE8] transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#14532D]" />
                          <span>Quick Report Glitch</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate('/about');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#F2EFE8] transition-colors"
                        >
                          <Info className="w-3.5 h-3.5 text-[#52525B]" />
                          <span>About UPSC NewsHub</span>
                        </button>
                      </div>

                      <div className="border-t border-[#18181B]/12 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            logout();
                            navigate('/login');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    </div>
                  </>,
                  document.body
                )}
            </div>

            {/* Mobile/Tablet Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg bg-white border-2 border-[#18181B] text-[#18181B] shadow-[2px_2px_0px_#18181B]"
              aria-label="Toggle workspace menu"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar Drop-down */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[#18181B]/15 bg-[#F2EFE8]"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2.5"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Ask your uploaded PDFs or search GS topics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-[#18181B] text-sm text-[#18181B] placeholder-[#A1A1AA] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs sm:text-sm font-bold border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] transition-all shrink-0"
                >
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile/Tablet Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-t-2 border-[#18181B] bg-[#FBFBF8]"
            >
              <div className="px-4 py-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.path);
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${
                        active
                          ? 'bg-[#1E3A8A] text-white border-[#18181B] shadow-[3px_3px_0px_#18181B]'
                          : 'bg-white text-[#18181B] border-[#18181B]/20 hover:border-[#18181B]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
                <NavLink
                  to="/feedback"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${
                      isActive
                        ? 'bg-[#EA580C] text-white border-[#18181B] shadow-[3px_3px_0px_#18181B]'
                        : 'bg-white text-[#18181B] border-[#18181B]/20 hover:border-[#18181B]'
                    }`
                  }
                >
                  <MessageSquarePlus className="w-4 h-4 shrink-0" />
                  <span>Feedback</span>
                </NavLink>
                {user?.role === 'ADMIN' && (
                  <NavLink
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${
                        isActive
                          ? 'bg-[#14532D] text-white border-[#18181B] shadow-[3px_3px_0px_#18181B]'
                          : 'bg-[#F0FDF4] text-[#14532D] border-[#14532D]/40'
                      }`
                    }
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>Admin Console</span>
                  </NavLink>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </>
  );
};
