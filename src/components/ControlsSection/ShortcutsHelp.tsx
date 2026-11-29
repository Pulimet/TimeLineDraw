import React from 'react';
import { Keyboard } from 'lucide-react';
import { Popover } from '../ui/Popover';
import { modKeyLabel, SHORTCUTS } from '../../constants/shortcuts';

export const ShortcutsHelp: React.FC = () => (
  <Popover
    className="w-80 p-3"
    trigger={({ toggle, open }) => (
      <button onClick={toggle} className="icon-btn" aria-expanded={open} title="Keyboard shortcuts">
        <Keyboard size={18} />
      </button>
    )}
  >
    {() => (
      <>
        <h3 className="mb-2 px-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">Shortcuts</h3>
        <ul className="space-y-1">
          {SHORTCUTS.map((s) => (
            <li key={s.label} className="flex items-center justify-between gap-3 px-1 py-0.5 text-sm">
              <span className="text-slate-600 dark:text-slate-300">{s.label}</span>
              <span className="flex shrink-0 gap-1">
                {s.keys.map((k) => (
                  <kbd key={k} className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-px font-mono text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {k === 'Mod' ? modKeyLabel : k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </>
    )}
  </Popover>
);
