export const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ['Mod', 'Z'], label: 'Undo' },
  { keys: ['Mod', 'Shift', 'Z'], label: 'Redo (or Mod+Y)' },
  { keys: ['Click'], label: 'Select event' },
  { keys: ['Double-click'], label: 'Edit event / add event on empty row space' },
  { keys: ['Enter'], label: 'Edit selected event' },
  { keys: ['Mod', 'D'], label: 'Duplicate selected event' },
  { keys: ['Delete'], label: 'Delete selected event' },
  { keys: ['←', '→'], label: 'Nudge selected event (Shift for 10x)' },
  { keys: ['/'], label: 'Focus search' },
  { keys: ['Esc'], label: 'Deselect / close dialog' },
  { keys: ['Alt', 'Drag'], label: 'Drag without snapping' },
];

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
export const modKeyLabel = isMac ? '⌘' : 'Ctrl';
