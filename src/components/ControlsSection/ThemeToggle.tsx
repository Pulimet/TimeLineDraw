import React from 'react';
import { motion } from 'motion/react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTimelineStore } from '../../store/timelineStore';
import type { ThemePreference } from '../../types/timeline';
import { cn } from '../../utils/cn';

const OPTIONS: { value: ThemePreference; icon: React.ReactNode; label: string }[] = [
  { value: 'system', icon: <Monitor size={15} />, label: 'System theme' },
  { value: 'light', icon: <Sun size={15} />, label: 'Light theme' },
  { value: 'dark', icon: <Moon size={15} />, label: 'Dark theme' },
];

export const ThemeToggle: React.FC = () => {
  const theme = useTimelineStore((s) => s.theme);
  const setTheme = useTimelineStore((s) => s.setTheme);

  return (
    <div role="radiogroup" aria-label="Theme" className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={theme === o.value}
          title={o.label}
          onClick={() => setTheme(o.value)}
          className={cn(
            'relative flex size-7 items-center justify-center rounded-md transition-colors',
            theme === o.value ? 'text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          )}
        >
          {theme === o.value && (
            <motion.span
              layoutId="theme-pill"
              className="absolute inset-0 rounded-md bg-white shadow-sm dark:bg-slate-600"
              transition={{ type: 'spring', bounce: 0.25, duration: 0.4 }}
            />
          )}
          <span className="relative">{o.icon}</span>
        </button>
      ))}
    </div>
  );
};
