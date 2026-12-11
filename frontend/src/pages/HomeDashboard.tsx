import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Flame,
  Newspaper,
  GraduationCap,
  FileText,
  Bookmark,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Zap,
  BookOpen,
  Building2,
  FileSearch,
  X,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { NewsItem, getAllNews } from '../services/newsData';
import { fetchRealtimeBreakingNews } from '../services/realtimeNewsService';

export const HomeDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [searchPrompt, setSearchPrompt] = useState('');
  const [newsList, setNewsList] = useState<NewsItem[]>(getAllNews());
  const [readingArticle, setReadingArticle] = useState<NewsItem | null>(null);

  React.useEffect(() => {
    fetchRealtimeBreakingNews().then((items) => setNewsList(items));

    const onFocus = () => {
      fetchRealtimeBreakingNews(true).then((items) => setNewsList(items));
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  React.useEffect(() => {
    if (readingArticle) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [readingArticle]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchPrompt.trim()) {
      navigate(`/ai/research?q=${encodeURIComponent(searchPrompt.trim())}`);
    }
  };

  const sampleNews = newsList.slice(0, 8);
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const quickModules = [
    {
      title: 'Newspapers',
      subtitle: 'Daily PDFs & e-papers',
      path: '/newspapers',
      icon: Newspaper,
      badgeBg: 'bg-[#1E3A8A] text-white',
    },
    {
      title: 'UPSC Hub',
      subtitle: 'Prelims & Mains briefs',
      path: '/upsc',
      icon: GraduationCap,
      badgeBg: 'bg-[#EA580C] text-white',
    },
    {
      title: 'Document RAG',
      subtitle: 'Page-cited PDF Q&A',
      path: '/ai/research',
      icon: FileSearch,
      badgeBg: 'bg-[#14532D] text-white',
    },
    {
      title: 'My Documents',
      subtitle: 'Upload & index PDFs',
      path: '/documents',
      icon: FileText,
      badgeBg: 'bg-[#18181B] text-white',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Daylight Swiss-Editorial Welcome & Research Desk Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-white p-6 sm:p-8 border-2 border-[#18181B] shadow-[7px_7px_0px_#18181B]">
        {/* Crisp Royal Cobalt top accent rule */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#1E3A8A]" aria-hidden="true" />

        <div className="relative z-10 space-y-6 pt-1">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#EA580C] mb-2">
                Daily UPSC Briefing ·{' '}
                {new Date().toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#18181B] tracking-tight">
                {timeGreeting},{' '}
                <span className="relative inline-block italic text-[#1E3A8A]">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    style={{ originX: 0 }}
                    className="absolute left-0 right-0 bottom-0.5 h-3 bg-[#FED7AA] -z-10 rounded-sm"
                    aria-hidden="true"
                  />
                  {user?.name || 'Aspirant'}
                </span>
              </h1>
              <p className="text-[#52525B] text-sm mt-1.5">
                Query your uploaded PDFs for exact page citations or dive straight into today&apos;s editions.
              </p>
            </div>
          </div>

          {/* Research Input */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-3xl">
            <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="text"
                placeholder='Ask your documents: "Summarize India-China border disengagement in GS-II format"'
                value={searchPrompt}
                onChange={(e) => setSearchPrompt(e.target.value)}
                className="flex-1 px-4 py-3.5 rounded-xl bg-[#FBFBF8] border-2 border-[#18181B] text-[#18181B] placeholder-[#A1A1AA] text-sm focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition-all"
              />
              <button
                type="submit"
                className="px-5 py-3.5 rounded-xl bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-sm font-bold border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 shrink-0"
              >
                <span>Research</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Quick Access Modules Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickModules.map((mod) => {
          const Icon = mod.icon;
          return (
            <button
              key={mod.path}
              type="button"
              onClick={() => navigate(mod.path)}
              className="text-left bg-white p-5 rounded-2xl border-2 border-[#18181B] shadow-[5px_5px_0px_#18181B] hover:-translate-y-1 hover:shadow-[7px_7px_0px_#18181B] transition-all flex flex-col justify-between group"
            >
              <div
                className={`w-10 h-10 rounded-xl border-2 border-[#18181B] flex items-center justify-center mb-3.5 ${mod.badgeBg}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-[#18181B] text-base group-hover:text-[#1E3A8A] transition-colors">
                  {mod.title}
                </h3>
                <p className="text-xs text-[#52525B] mt-0.5">{mod.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Content Split: Today's News + Daily Brief Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Today's Top News */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b-2 border-[#18181B]/15">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#EA580C]" />
              <h2 className="font-serif text-xl font-bold text-[#18181B]">
                Today&apos;s Important UPSC News
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/news')}
              className="text-xs font-bold text-[#1E3A8A] hover:text-[#EA580C] flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {sampleNews.map((item) => (
              <div
                key={item.id}
                className="bg-white p-5 rounded-2xl border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#18181B] transition-all space-y-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase bg-[#EFF6FF] text-[#1E3A8A] border border-[#1E3A8A]/30">
                      {item.gsPaper}
                    </span>
                    <span className="text-xs text-[#52525B] font-medium">
                      {item.source} · {item.date}
                    </span>
                  </div>
                  {item.importance === 'HIGH' && (
                    <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase bg-[#FFF7ED] text-[#C2410C] border border-[#EA580C]/40">
                      HIGH RELEVANCE
                    </span>
                  )}
                </div>

                <h3
                  className="font-serif font-bold text-[#18181B] text-lg leading-snug hover:text-[#1E3A8A] cursor-pointer transition-colors"
                  onClick={() => setReadingArticle(item)}
                >
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed line-clamp-2">
                  {item.summary}
                </p>

                <div className="pt-3 flex items-center justify-between border-t border-[#18181B]/12">
                  <button
                    type="button"
                    onClick={() => setReadingArticle(item)}
                    className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A] hover:text-[#EA580C] transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Read Full Analysis</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(`/ai/research?q=${encodeURIComponent(item.title)}`)}
                    className="text-[#52525B] hover:text-[#18181B] text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Research Topic</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Daily Brief & Practice Widget */}
        <div className="space-y-6">
          {/* Daily Brief Box */}
          <div className="bg-white p-6 rounded-2xl border-2 border-[#18181B] shadow-[5px_5px_0px_#18181B] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#EA580C]" />
                <h3 className="font-serif font-bold text-[#18181B] text-base">Daily UPSC Brief</h3>
              </div>
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/40">
                TOP HEADLINES
              </span>
            </div>

            <p className="text-xs text-[#52525B] leading-relaxed">
              Structured current affairs highlights covering Polity, Economy, Environment, and Defence.
            </p>

            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-[#FBFBF8] border border-[#18181B]/15 text-xs text-[#3F3F46] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#18181B]">Indo-Pacific Maritime Exercise:</span>{' '}
                  14 Navies participate in QUAD-led drills off Visakhapatnam.
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#FBFBF8] border border-[#18181B]/15 text-xs text-[#3F3F46] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#18181B]">RBI MPC Minutes:</span> Core Inflation
                  stabilizes at 3.8%; Repo rate unchanged.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/news')}
              className="w-full py-2.5 rounded-xl bg-[#F2EFE8] hover:bg-[#18181B] hover:text-white text-xs font-bold text-[#18181B] border-2 border-[#18181B] transition-colors flex items-center justify-center gap-2"
            >
              <span>View All Live News</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Practice MCQs & Mains Spotlight */}
          <div className="bg-[#1E3A8A] text-white p-6 rounded-2xl border-2 border-[#18181B] shadow-[6px_6px_0px_#18181B] space-y-4">
            <div className="flex items-center gap-2 text-[#FED7AA]">
              <Zap className="w-4 h-4" />
              <h3 className="font-serif font-bold text-white text-base">Practice MCQs &amp; Mains</h3>
            </div>

            <p className="text-xs text-[#DBEAFE] leading-relaxed">
              Generate instant Prelims MCQs or structured Mains answer outlines directly from today&apos;s headlines.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  navigate('/ai/research?q=Generate%205%20Prelims%20MCQs%20from%20today%27s%20news')
                }
                className="py-2.5 px-3 rounded-xl bg-[#EA580C] hover:bg-[#DC4C06] text-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] text-xs font-bold text-center transition-all"
              >
                Prelims Quiz
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    '/ai/research?q=Give%20me%20today%27s%20Mains%20question%20and%20model%20answer'
                  )
                }
                className="py-2.5 px-3 rounded-xl bg-[#FBFBF8] hover:bg-[#F2EFE8] text-[#18181B] border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] text-xs font-bold text-center transition-all"
              >
                Mains Answers
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── FULL ARTICLE READER MODAL (Daylight Swiss-Editorial) ───────────────────────── */}
      {readingArticle &&
        createPortal(
          <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 md:p-6 bg-black/55 backdrop-blur-sm">
            <div
              className="absolute inset-0 bg-transparent cursor-pointer"
              onClick={() => setReadingArticle(null)}
            />

            <div
              className="relative z-10 w-full max-w-3xl max-h-[90vh] rounded-2xl border-2 border-[#18181B] shadow-[10px_10px_0px_#18181B] flex flex-col overflow-hidden bg-[#FBFBF8] text-[#18181B]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header Bar */}
              <div className="px-6 py-4 border-b-2 border-[#18181B]/15 flex items-center justify-between bg-white shrink-0 gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded font-mono text-xs font-bold uppercase bg-[#EFF6FF] text-[#1E3A8A] border border-[#1E3A8A]/30">
                    {readingArticle.gsPaper}
                  </span>
                  <span className="text-xs text-[#52525B] font-medium">
                    {readingArticle.source} · {readingArticle.date}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/ai/research?q=${encodeURIComponent(readingArticle.title)}`)
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-bold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center gap-1.5 transition-all"
                  >
                    <FileSearch className="w-3.5 h-3.5" />
                    <span>Research</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadingArticle(null)}
                    className="p-2 rounded-lg bg-[#F2EFE8] hover:bg-[#FEE2E2] text-[#18181B] hover:text-[#DC2626] border border-[#18181B]/20 transition-colors"
                    title="Close Reader"
                    aria-label="Close reader"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-6 md:p-8 overflow-y-auto space-y-6 text-[#27272A] flex-1">
                <div>
                  <h1 className="font-serif text-xl md:text-2xl font-bold text-[#18181B] leading-tight">
                    {readingArticle.title}
                  </h1>
                  {readingArticle.syllabusTheme && (
                    <div className="mt-3 p-3 rounded-xl bg-[#EFF6FF] border border-[#1E3A8A]/25 text-xs text-[#1E3A8A] flex items-start gap-2">
                      <BookOpen className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Syllabus Mapping:</span>{' '}
                        {readingArticle.syllabusTheme}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3 text-sm leading-relaxed text-[#3F3F46] font-normal">
                  {(readingArticle.fullArticle || readingArticle.summary || readingArticle.title)
                    .split('\n\n')
                    .map((block: string, blockIdx: number) => {
                      const lines = block
                        .split('\n')
                        .map((l: string) => l.trim())
                        .filter(Boolean);
                      return (
                        <div key={blockIdx} className="space-y-2">
                          {lines.map((line: string, lIdx: number) => {
                            if (line.startsWith('### ')) {
                              return (
                                <h3
                                  key={lIdx}
                                  className="font-serif text-base font-bold text-[#1E3A8A] pt-3 pb-1 border-b border-[#18181B]/12 flex items-center gap-2"
                                >
                                  <span className="w-2 h-2 rounded-full bg-[#EA580C] shrink-0" />
                                  <span>{line.replace('### ', '')}</span>
                                </h3>
                              );
                            }
                            if (/^\d+\.\s+/.test(line)) {
                              const match = line.match(/^(\d+\.\s+)(.*)/);
                              const num = match ? match[1] : '';
                              const content = match ? match[2] : line;
                              const parts = content.split(/(\*\*[^*]+\*\*)/g);
                              return (
                                <div
                                  key={lIdx}
                                  className="pl-3 my-1.5 flex items-start gap-2 text-[#3F3F46] text-sm leading-relaxed"
                                >
                                  <span className="text-[#1E3A8A] font-bold shrink-0">{num}</span>
                                  <div>
                                    {parts.map((p: string, pIdx: number) =>
                                      p.startsWith('**') && p.endsWith('**') ? (
                                        <strong key={pIdx} className="font-bold text-[#18181B]">
                                          {p.slice(2, -2)}
                                        </strong>
                                      ) : (
                                        p
                                      )
                                    )}
                                  </div>
                                </div>
                              );
                            }
                            if (line.startsWith('- ') || line.startsWith('* ')) {
                              const raw = line.replace(/^[-*]\s+/, '');
                              const parts = raw.split(/(\*\*[^*]+\*\*)/g);
                              return (
                                <div
                                  key={lIdx}
                                  className="pl-3 my-1.5 flex items-start gap-2 text-[#3F3F46] text-sm leading-relaxed"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C] shrink-0 mt-2" />
                                  <div>
                                    {parts.map((p: string, pIdx: number) =>
                                      p.startsWith('**') && p.endsWith('**') ? (
                                        <strong key={pIdx} className="font-bold text-[#18181B]">
                                          {p.slice(2, -2)}
                                        </strong>
                                      ) : (
                                        p
                                      )
                                    )}
                                  </div>
                                </div>
                              );
                            }
                            const parts = line.split(/(\*\*[^*]+\*\*)/g);
                            return (
                              <p key={lIdx} className="text-[#3F3F46] leading-relaxed text-sm">
                                {parts.map((p: string, pIdx: number) =>
                                  p.startsWith('**') && p.endsWith('**') ? (
                                    <strong key={pIdx} className="font-bold text-[#18181B]">
                                      {p.slice(2, -2)}
                                    </strong>
                                  ) : (
                                    p
                                  )
                                )}
                              </p>
                            );
                          })}
                        </div>
                      );
                    })}
                </div>

                {Array.isArray(readingArticle.prelimsPoints) &&
                  readingArticle.prelimsPoints.length > 0 && (
                    <div className="rounded-xl p-5 bg-[#F0FDF4] border-2 border-[#14532D]/30 space-y-3">
                      <div className="flex items-center gap-2 text-[#14532D] text-xs font-bold uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Prelims Key Facts &amp; Pointers</span>
                      </div>
                      <ul className="space-y-2 text-xs text-[#27272A]">
                        {readingArticle.prelimsPoints.map((point: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#14532D] shrink-0 mt-1.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                {Array.isArray(readingArticle.mainsPoints) &&
                  readingArticle.mainsPoints.length > 0 && (
                    <div className="rounded-xl p-5 bg-[#EFF6FF] border-2 border-[#1E3A8A]/25 space-y-3">
                      <div className="flex items-center gap-2 text-[#1E3A8A] text-xs font-bold uppercase tracking-wider">
                        <Building2 className="w-4 h-4" />
                        <span>Mains Analytical Dimensions &amp; Perspectives</span>
                      </div>
                      <ul className="space-y-2.5 text-xs text-[#27272A]">
                        {readingArticle.mainsPoints.map((point: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A] shrink-0 mt-1.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                {readingArticle.mainsQuestion && (
                  <div className="rounded-xl p-5 bg-[#FFF7ED] border-2 border-[#EA580C]/35 space-y-3">
                    <div className="flex items-center gap-2 text-[#C2410C] text-xs font-bold uppercase tracking-wider">
                      <FileText className="w-4 h-4" />
                      <span>UPSC Model Mains Question for Practice</span>
                    </div>
                    <p className="text-xs font-semibold text-[#7C2D12] italic leading-relaxed">
                      &ldquo;{readingArticle.mainsQuestion}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
