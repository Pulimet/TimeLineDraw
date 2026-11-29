import React from 'react';
import { useStore } from 'zustand';
import { Redo2, Undo2 } from 'lucide-react';
import { useTimelineStore } from '../../store/timelineStore';
import { modKeyLabel } from '../../constants/shortcuts';

export const UndoRedoControls: React.FC = () => {
  const undo = useStore(useTimelineStore.temporal, (s) => s.undo);
  const redo = useStore(useTimelineStore.temporal, (s) => s.redo);
  const canUndo = useStore(useTimelineStore.temporal, (s) => s.pastStates.length > 0);
  const canRedo = useStore(useTimelineStore.temporal, (s) => s.futureStates.length > 0);

  return (
    <div className="flex items-center">
      <button onClick={() => undo()} disabled={!canUndo} className="icon-btn" title={`Undo (${modKeyLabel}+Z)`}>
        <Undo2 size={18} />
      </button>
      <button onClick={() => redo()} disabled={!canRedo} className="icon-btn" title={`Redo (${modKeyLabel}+Shift+Z)`}>
        <Redo2 size={18} />
      </button>
    </div>
  );
};
