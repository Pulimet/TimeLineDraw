import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleCheck, CircleAlert, Info, X } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';
import { cn } from '../../utils/cn';

const ICONS = {
  success: <CircleCheck size={18} className="text-emerald-500" />,
  error: <CircleAlert size={18} className="text-rose-500" />,
  info: <Info size={18} className="text-indigo-500" />,
};

export const Toaster: React.FC = () => {
  const toasts = useUiStore((s) => s.toasts);
  const dismiss = useUiStore((s) => s.dismissToast);

  return (
    <ol className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-80 flex-col gap-2" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.li
            key={t.id}
            layout
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.2 }}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-xl border bg-white/95 p-3 text-sm shadow-lg backdrop-blur',
              'border-slate-200 text-slate-700 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200'
            )}
          >
            <span className="mt-px shrink-0">{ICONS[t.kind]}</span>
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="shrink-0 text-slate-400 hover:text-slate-600" aria-label="Dismiss">
              <X size={14} />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
};
