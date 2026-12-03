import React from 'react';
import { Trash2 } from 'lucide-react';
import { useTimelineStore } from '../../store/timelineStore';
import { confirmDialog, useUiStore } from '../../store/uiStore';

export const ClearAllButton: React.FC = () => {
  const clearAll = useTimelineStore((s) => s.clearAll);
  const isEmpty = useTimelineStore((s) => s.flows.length === 0 && s.archivedFlows.length === 0);

  const handleClearAll = async () => {
    const ok = await confirmDialog({
      title: 'Clear everything?',
      message: 'All flows, archived flows and events will be deleted. You can undo this with Undo.',
      confirmLabel: 'Clear all',
      danger: true,
    });
    if (ok) {
      clearAll();
      useUiStore.getState().setSelectedEventId(null);
    }
  };

  return (
    <button onClick={handleClearAll} disabled={isEmpty} className="icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" title="Clear all data">
      <Trash2 size={18} />
    </button>
  );
};
