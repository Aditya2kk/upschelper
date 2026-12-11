import React from 'react';
import { Bookmark, Trash2, FileSearch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SavedArticles: React.FC = () => {
  const navigate = useNavigate();

  const savedList = [
    {
      id: '1',
      title: 'India-China Bilateral Dialogue on Border Disengagement Advances in Eastern Ladakh',
      sourceName: 'The Hindu',
      savedAt: '23 Aug 2026',
      gsPaper: 'GS-II',
      category: 'GEOPOLITICS',
    },
    {
      id: '2',
      title: 'India Semiconductor Mission Approves Phase-II Fabrication Plants',
      sourceName: 'Indian Express',
      savedAt: '23 Aug 2026',
      gsPaper: 'GS-III',
      category: 'SCIENCE_TECH',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] font-mono text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A] mb-3">
          <Bookmark className="w-3.5 h-3.5 text-[#EA580C]" />
          <span>Personal Library</span>
        </div>
        <h1 className="font-serif text-2xl md:text-3xl font-bold text-[#18181B] tracking-tight">
          Saved Articles &amp; Notes
        </h1>
        <p className="text-sm text-[#52525B] mt-1">
          Review your bookmarked articles and research summaries for revision.
        </p>
      </div>

      <div className="space-y-4">
        {savedList.map((item) => (
          <div
            key={item.id}
            className="bg-white p-5 rounded-2xl border-2 border-[#18181B] shadow-[5px_5px_0px_#18181B] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-[#EFF6FF] text-[#1E3A8A] border border-[#1E3A8A]/30">
                  {item.gsPaper}
                </span>
                <span className="text-xs text-[#52525B] font-medium">
                  {item.sourceName} · Saved on {item.savedAt}
                </span>
              </div>
              <h3 className="font-serif font-bold text-[#18181B] text-base sm:text-lg leading-snug">
                {item.title}
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate(`/ai/analysis/${item.id}`)}
                className="p-2.5 rounded-xl bg-[#EFF6FF] text-[#1E3A8A] border border-[#1E3A8A]/30 hover:bg-[#1E3A8A] hover:text-white transition-colors"
                title="View Analysis"
              >
                <FileSearch className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="p-2.5 rounded-xl text-[#52525B] hover:text-[#DC2626] hover:bg-[#FEF2F2] border border-transparent hover:border-[#DC2626]/30 transition-colors"
                title="Remove Bookmark"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
