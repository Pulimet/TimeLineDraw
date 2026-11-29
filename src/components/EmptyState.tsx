import React from 'react';
import { motion } from 'motion/react';
import { ChartGantt, Layers, Sparkles } from 'lucide-react';
import { useUiStore } from '../store/uiStore';
import { useTimelineStore } from '../store/timelineStore';
import { createSampleData } from '../constants/sample';

export const EmptyState: React.FC = () => {
  const importData = useTimelineStore((s) => s.importData);
  const setAddDialog = useUiStore((s) => s.setAddDialog);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center"
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/30"
      >
        <ChartGantt size={30} />
      </motion.div>
      <div>
        <h2 className="text-lg font-semibold">No flows yet</h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Click New flow to start drawing your timeline, or load a sample to explore the features.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button className="btn-primary" onClick={() => setAddDialog('flow')}>
          <Layers size={16} /> New flow
        </button>
        <button className="btn-secondary" onClick={() => importData(createSampleData())}>
          <Sparkles size={16} className="text-indigo-500" /> Load sample timeline
        </button>
      </div>
    </motion.div>
  );
};
