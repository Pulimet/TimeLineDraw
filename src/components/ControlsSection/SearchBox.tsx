import React from 'react';
import { Search, X } from 'lucide-react';
import { useTimelineStore } from '../../store/timelineStore';
import { useUiStore } from '../../store/uiStore';

export const SearchBox: React.FC = () => {
  const query = useUiStore((s) => s.searchQuery);
  const setQuery = useUiStore((s) => s.setSearchQuery);
  const q = query.trim().toLowerCase();
  const matchCount = useTimelineStore((s) =>
    q ? s.events.filter((e) => e.title.toLowerCase().includes(q) || e.notes?.toLowerCase().includes(q)).length : 0
  );

  return (
    <div className="relative w-full max-w-64">
      <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
      <input
        id="timeline-search"
        type="search"
        placeholder="Search events…  /"
        aria-label="Search events"
        className="input-base h-9 pr-16 pl-9 [&::-webkit-search-cancel-button]:hidden"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setQuery('');
            e.currentTarget.blur();
          }
        }}
      />
      {query && (
        <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
          <span className="rounded bg-slate-100 px-1.5 text-[11px] text-slate-500 tabular-nums dark:bg-slate-800">{matchCount}</span>
          <button className="text-slate-400 hover:text-slate-600" aria-label="Clear search" onClick={() => setQuery('')}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
