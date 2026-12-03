import React from 'react';
import { Archive } from 'lucide-react';
import { useTimelineStore } from '../../store/timelineStore';
import { useUiStore } from '../../store/uiStore';
import { cn } from '../../utils/cn';

export const ArchiveToggle: React.FC = () => {
  const open = useUiStore((s) => s.archiveOpen);
  const toggle = useUiStore((s) => s.toggleArchive);
  const count = useTimelineStore((s) => s.archivedFlows.length);

  return (
    <button
      onClick={toggle}
      aria-pressed={open}
      className={cn('icon-btn relative', open && 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300')}
      title={open ? 'Hide archived flows' : 'Show archived flows'}
    >
      <Archive size={18} />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-indigo-600 px-1 text-center text-[10px] leading-4 text-white">
          {count}
        </span>
      )}
    </button>
  );
};
