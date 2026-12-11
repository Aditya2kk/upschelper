import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Bell,
  FileSearch,
  LogOut,
  User as UserIcon,
  Command,
  Newspaper,
  Flame,
  FileText,
  Trash2,
  MessageSquare,
  Info,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { FeedbackModal } from './FeedbackModal';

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
    description: 'Curated GS-I to GS-IV editorial briefings added with Prelims & Mains pointers.',
    time: 'Today · 8:00 AM',
    type: 'NEWS',
    unread: true,
    actionUrl: '/news',
  },
  {
    id: 'notif-3',
    title: 'In-Depth Article Reader Ready',
    description: 'Open any news briefing to inspect syllabus mapping, key facts, and practice Mains prompts.',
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
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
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
        return <Newspaper className="w-4 h-4 text-[#e5b967]" />;
      case 'NEWS':
        return <Flame className="w-4 h-4 text-[#e06d53]" />;
      case 'FEATURE':
        return <Info className="w-4 h-4 text-emerald-400" />;
      case 'AI':
        return <FileText className="w-4 h-4 text-[#c7c0b4]" />;
    }
  };

  return (
    <>
      <header className="h-16 border-b border-[#282622] bg-[#151412]/95 backdrop-blur-md sticky top-0 z-50 px-3 sm:px-6 flex items-center justify-between gap-3 sm:gap-4">
        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl relative min-w-0">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#7d766b] absolute left-3 pointer-events-none shrink-0" />
            <input
              type="text"
              placeholder="Search news, GS topics, uploaded PDFs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 sm:pr-12 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm bg-[#111110] border border-[#2d2a25] text-[#f2efe9] placeholder-[#6e685e] focus:outline-none focus:border-[#d95338] focus:ring-1 focus:ring-[#d95338]/40 transition-all"
            />
            <kbd className="absolute right-3 hidden sm:flex items-center gap-0.5 text-[10px] font-mono text-[#7d766b] bg-[#1a1816] px-1.5 py-0.5 rounded border border-[#2d2a25] pointer-events-none">
              <Command className="w-2.5 h-2.5" /> K
            </kbd>
          </div>
        </form>

        {/* Action Right Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Document Research Quick Button */}
          <button
            onClick={() => navigate('/ai/research')}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#23201d] text-[#f2efe9] border border-[#3a352f] hover:border-[#d95338] transition-colors"
          >
            <FileSearch className="w-3.5 h-3.5 text-[#e06d53]" />
            <span>Research Desk</span>
          </button>

          {/* Notifications Button & Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                setIsProfileOpen(false);
              }}
              className={`p-2 rounded-lg transition-colors relative ${
                isNotifOpen
                  ? 'bg-[#b83b24] text-white'
                  : 'text-[#a39c90] hover:text-[#f2efe9] hover:bg-[#23201d]'
              }`}
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#e06d53] absolute top-1.5 right-1.5" />
              )}
            </button>
            {isNotifOpen &&
              createPortal(
                <>
                  <div
                    className="fixed inset-0 z-[999980] bg-black/40"
                    onClick={() => setIsNotifOpen(false)}
                  />
                  <div
                    style={{ backgroundColor: '#181715' }}
                    className="fixed top-16 right-3 sm:right-6 w-[calc(100vw-1.5rem)] sm:w-96 max-w-sm rounded-xl border border-[#2f2c27] shadow-2xl z-[999999] overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-4 py-3 border-b border-[#282622] flex items-center justify-between bg-[#151412]">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-[#f2efe9]">Briefing Alerts</h3>
                        {unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 font-mono text-[10px] font-semibold rounded bg-[#b83b24] text-white">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] text-[#e5b967] hover:underline font-medium"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-[#24221e]">
                      {notifications.length > 0 ? (
                        notifications.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => handleNotificationClick(item)}
                            className={`p-3.5 hover:bg-[#22201d] cursor-pointer transition-colors flex items-start gap-3 ${
                              item.unread ? 'bg-[#1e1b18]' : ''
                            }`}
                          >
                            <div className="p-2 rounded-lg bg-[#24211e] border border-[#332f29] shrink-0 mt-0.5">
                              {getNotifIcon(item.type)}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <h4 className={`text-xs font-semibold truncate ${item.unread ? 'text-[#f2efe9]' : 'text-[#b8b1a5]'}`}>
                                  {item.title}
                                </h4>
                                <span className="font-mono text-[10px] text-[#7d766b] shrink-0">{item.time}</span>
                              </div>
                              <p className="text-[11px] text-[#9c9487] mt-0.5 leading-relaxed line-clamp-2">
                                {item.description}
                              </p>
                            </div>

                            {item.unread && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#e06d53] shrink-0 mt-2" />
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="py-8 text-center text-[#7d766b] text-xs">
                          No new notifications
                        </div>
                      )}
                    </div>

                    {notifications.length > 0 && (
                      <div className="px-4 py-2 border-t border-[#282622] bg-[#151412] flex items-center justify-between text-[11px] text-[#8a8275]">
                        <span>Daily edition updates</span>
                        <button
                          onClick={handleClearAll}
                          className="hover:text-[#e06d53] transition-colors flex items-center gap-1"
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
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsNotifOpen(false);
              }}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-[#23201d] transition-colors border border-transparent hover:border-[#35322d]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#23201d] border border-[#3d3830] flex items-center justify-center font-serif text-xs font-bold text-[#e5b967]">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            </button>

            {isProfileOpen &&
              createPortal(
                <>
                  <div
                    className="fixed inset-0 z-[999980] bg-black/20"
                    onClick={() => setIsProfileOpen(false)}
                  />
                  <div
                    style={{ backgroundColor: '#181715' }}
                    className="fixed top-16 right-3 sm:right-6 w-56 max-w-[calc(100vw-2rem)] border border-[#2f2c27] rounded-xl shadow-2xl py-2 z-[999999]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-4 py-2.5 border-b border-[#282622]">
                      <p className="text-sm font-semibold text-[#f2efe9]">{user?.name}</p>
                      <p className="text-xs text-[#8a8275] truncate">{user?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase rounded bg-[#b83b24]/20 text-[#e87962] border border-[#b83b24]/30">
                        {user?.role}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        navigate('/saved');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#d4cec3] hover:bg-[#23201d] transition-colors"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-[#8a8275]" />
                      <span>My Bookmarks</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        navigate('/about');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#d4cec3] hover:bg-[#23201d] transition-colors"
                    >
                      <Info className="w-3.5 h-3.5 text-[#8a8275]" />
                      <span>About Platform</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        setIsFeedbackOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#e5b967] hover:bg-[#23201d] transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#d4a044]" />
                      <span>Report Glitch / Feedback</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#e87962] hover:bg-[#b83b24]/15 transition-colors border-t border-[#282622] mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5 text-[#e87962]" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </>,
                document.body
              )}
          </div>
        </div>
      </header>

      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </>
  );
};
