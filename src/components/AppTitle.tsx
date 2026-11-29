import React from 'react';
import { motion } from 'motion/react';
import { ChartGantt } from 'lucide-react';

export const AppTitle: React.FC = () => (
  <div className="flex items-center gap-3">
    <motion.div
      initial={{ rotate: -12, scale: 0.8, opacity: 0 }}
      animate={{ rotate: 0, scale: 1, opacity: 1 }}
      transition={{ type: 'spring', bounce: 0.5 }}
      className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-500/30"
    >
      <ChartGantt size={20} />
    </motion.div>
    <div className="leading-tight">
      <h1 className="text-base font-semibold tracking-tight">TimeLineDraw</h1>
      <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">Draw and rearrange horizontal flow timelines</p>
    </div>
  </div>
);
