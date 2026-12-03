// All website copy lives here. Sourced from README.md, CHANGELOG.md and src/.
// Screenshot names map to website/public/screenshots/<name>-<light|dark>[@2x].webp (see scripts/screenshots.mjs).

export const site = {
  name: 'TimeLineDraw',
  tagline: 'Draw, rearrange and share horizontal flow timelines in your browser.',
  description:
    'TimeLineDraw is a fast, local-first timeline editor. Lay out parallel flows, drag events into place, and export clean PNG, SVG or JSON. No account, no server.',
  repo: 'https://github.com/Pulimet/TimeLineDraw',
  appUrl: 'https://pulimet.github.io/TimeLineDraw/',
  license: 'MIT',
};

export const links = {
  releases: `${site.repo}/releases`,
  changelog: `${site.repo}/blob/main/CHANGELOG.md`,
  license: `${site.repo}/blob/main/LICENSE`,
  issues: `${site.repo}/issues`,
  readme: `${site.repo}#readme`,
};

export const nav = [
  { href: '#features', label: 'Features' },
  { href: '#audiences', label: 'Who it is for' },
  { href: '#tour', label: 'Tour' },
  { href: '#shortcuts', label: 'Shortcuts' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#start', label: 'Get started' },
];

export interface Shot {
  name: string;
  alt: string;
  mobile?: boolean;
}

export const shots = {
  timeline: { name: 'timeline', alt: 'Timeline with five flows of colored, non-overlapping events on a millisecond axis' },
  empty: { name: 'empty', alt: 'Empty state with New flow and Load sample timeline buttons' },
  addFlow: { name: 'add-flow', alt: 'New flow dialog with a flow name being typed' },
  addEvent: { name: 'add-event', alt: 'New event dialog with flow, start, end and color fields' },
  editEvent: { name: 'edit-event', alt: 'Event edit dialog with title, flow, start, end, color and notes' },
  selectEvent: { name: 'select-event', alt: 'Selected event showing its tooltip with notes and Edit, Duplicate, Delete actions' },
  settings: { name: 'settings', alt: 'Visual settings panel with max time, zoom, row height, text size and snap controls' },
  search: { name: 'search', alt: 'Search for "fetch" highlighting matching events' },
  fileMenu: { name: 'file-menu', alt: 'File menu with JSON import and export and PNG and SVG image export' },
  shortcuts: { name: 'shortcuts', alt: 'Keyboard shortcuts popover' },
  clearAll: { name: 'clear-all', alt: 'Confirmation dialog before clearing all flows and events' },
  styled: { name: 'styled', alt: 'Timeline zoomed in with larger text and compact rows' },
  mobile: { name: 'mobile', alt: 'TimeLineDraw on a phone-sized screen', mobile: true },
} satisfies Record<string, Shot>;

export const hero = {
  eyebrow: 'Open source · Local-first · MIT',
  title: 'Sketch timelines as fast as you think them.',
  lead: site.description,
  primary: { label: 'Open the app', href: site.appUrl },
  secondary: { label: 'Get started', href: '#start' },
  shot: shots.timeline,
};

export const stats = [
  { value: '0', label: 'servers or accounts. Everything stays in your browser' },
  { value: '3', label: 'export formats: JSON, PNG and SVG' },
  { value: '12', label: 'keyboard shortcuts for mouse-free editing' },
  { value: '1 ms', label: 'timing precision, with optional snap to grid' },
];

export const highlights = [
  {
    icon: 'layers',
    title: 'Parallel flows',
    body: 'Organize work into rows. Rename, reorder by drag, duplicate with all events, hide or show one or all.',
  },
  {
    icon: 'move',
    title: 'Direct manipulation',
    body: 'Drag events across time and between flows, resize from either edge, and drag a time-axis line to zoom. Snap to 10 ms to 1 s steps (hold Alt to bypass).',
  },
  {
    icon: 'shield',
    title: 'No overlaps, ever',
    body: 'Events inside a flow can never overlap. Invalid moves are rejected, so the timeline always stays readable.',
  },
  {
    icon: 'undo',
    title: 'Undo everything',
    body: 'Full undo and redo history. Continuous gestures like drags and sliders count as a single step.',
  },
  {
    icon: 'image',
    title: 'Share anywhere',
    body: 'Export pixel-perfect PNG or SVG for docs and slides, or JSON to version, diff and re-import.',
  },
  {
    icon: 'moon',
    title: 'Polished and accessible',
    body: 'System, light and dark themes with no flash, keyboard shortcuts, and animations that respect reduced motion.',
  },
];

export const audiences = [
  {
    id: 'everyone',
    label: 'Everyone',
    title: 'Plan and explain anything that happens over time',
    intro:
      'Product launches, app start-up sequences, release plans, incident timelines, lesson plans. If it has parallel tracks and durations, TimeLineDraw draws it.',
    points: [
      'Click New flow, then New event, or double-click any empty row space to drop an event right there.',
      'Drag to move, drag the edges to resize, double-click to edit title, times, color and notes.',
      'Drag a time-axis line to zoom, or focus it and use the left and right arrow keys.',
      'Notes appear in a tooltip, so the picture stays clean while the details stay close.',
      'Your work saves automatically in this browser. Export JSON to back it up or move it.',
      'Export a PNG or SVG and paste it straight into a doc, ticket or slide.',
    ],
    shots: [shots.addEvent, shots.selectEvent],
  },
  {
    id: 'qa',
    label: 'QA',
    title: 'Reproducible states and clear rules to test against',
    intro:
      'Every state is a JSON file, every rule is explicit, and every action is reachable from the keyboard. That makes TimeLineDraw easy to verify and easy to report bugs against.',
    points: [
      'Import a JSON file to merge it into the current state; flows with the same name are overridden. Attach the export to bug reports for exact repros.',
      'Invariant to check: events in the same flow never overlap; add, edit, drag and nudge are rejected when they would.',
      'Import validates input: flows and events are required (archived lists optional), other values are clamped to safe ranges.',
      'Limits: max time 5 to 30 s, zoom 0.1x to 5x, row height 28 to 160 px, text size 20% to 200%.',
      'State persists under the localStorage key timeline-storage; clear it to reset to a clean slate.',
      'Theme follows the OS on System; test light, dark and reduced-motion separately.',
    ],
    shots: [shots.editEvent, shots.fileMenu],
  },
  {
    id: 'developers',
    label: 'Developers',
    title: 'A small, modern React codebase that is easy to extend',
    intro:
      'React 19 and strict TypeScript on Vite 8, styled with Tailwind CSS 4. State is a single persisted Zustand store wrapped by zundo for undo and redo.',
    points: [
      'src/store/timelineStore.ts: persisted, undoable data and view settings. All mutations go through actions.',
      'src/store/uiStore.ts: transient UI state such as selection, search, toasts and confirm dialogs.',
      'Positions are percentages of maxDuration; times are stored as startMs and endMs.',
      'addEvent and updateEvent enforce non-overlap via hasOverlap and return false on rejection.',
      'Drag, resize and snap live in useDraggableEvent; flow reordering uses @dnd-kit.',
      'TimelineAxis changes the persisted, undoable zoom from time-axis drag and keyboard controls.',
      'npm run lint and npm run build (tsc -b && vite build) must pass before committing.',
    ],
    shots: [shots.settings, shots.styled],
  },
];

export const tour = [
  {
    group: 'Start',
    title: 'Start from nothing, or from a sample',
    body: 'A friendly empty state offers to create your first flow or load a sample timeline that shows off every feature.',
    shot: shots.empty,
  },
  {
    group: 'Build',
    title: 'Add flows',
    body: 'Flows are the rows of your timeline. Double-click a title to rename it; hover to duplicate, hide or delete; drag the grip to reorder.',
    shot: shots.addFlow,
  },
  {
    group: 'Build',
    title: 'Add events',
    body: 'Pick a flow, start and end time and a color from a 24-swatch palette. Or just double-click empty row space to add an event at that time.',
    shot: shots.addEvent,
  },
  {
    group: 'Edit',
    title: 'Select, inspect, act',
    body: 'Hover or select an event to see its notes and reveal Edit, Duplicate and Delete. Nudge it with the arrow keys, Shift for bigger steps.',
    shot: shots.selectEvent,
  },
  {
    group: 'Edit',
    title: 'Edit every detail',
    body: 'Change title, flow, start, end, color and notes in one dialog. Moving an event to a busy slot is rejected instead of overlapping.',
    shot: shots.editEvent,
  },
  {
    group: 'Navigate',
    title: 'Find events fast',
    body: 'Press / and type. Matches in titles and notes are highlighted with a live match count; everything else fades back.',
    shot: shots.search,
  },
  {
    group: 'Customize',
    title: 'Tune the view',
    body: 'Visual settings set max time, zoom, row height, text size and snap, plus one-click fit buttons and duration or from/to labels.',
    shot: shots.settings,
  },
  {
    group: 'Customize',
    title: 'Make it yours',
    body: 'Drag a time-axis line to zoom, or focus it and use the arrow keys. Shrink rows for density and scale text for presentations. View settings are undoable and persisted.',
    shot: shots.styled,
  },
  {
    group: 'Share',
    title: 'Import and export',
    body: 'The File menu imports JSON, merging it with your flows (a flow with the same name is overridden), and exports JSON, PNG or SVG without editor-only overlays.',
    shot: shots.fileMenu,
  },
  {
    group: 'Share',
    title: 'Archive flows',
    body: 'Archive a flow from its row, toggle the archived list from the header, then unarchive or delete from it. Archived flows are saved in exported JSON.',
    shot: shots.fileMenu,
  },
  {
    group: 'Share',
    title: 'Safe by default',
    body: 'Destructive actions ask first with an animated confirm dialog, and undo is always one shortcut away.',
    shot: shots.clearAll,
  },
];

export const shortcuts = [
  { keys: ['Mod', 'Z'], label: 'Undo' },
  { keys: ['Mod', 'Shift', 'Z'], label: 'Redo (or Mod+Y)' },
  { keys: ['Click'], label: 'Select event' },
  { keys: ['Double-click'], label: 'Edit event, or add an event on empty row space' },
  { keys: ['Enter'], label: 'Edit selected event' },
  { keys: ['Mod', 'D'], label: 'Duplicate selected event' },
  { keys: ['Delete'], label: 'Delete selected event' },
  { keys: ['←', '→'], label: 'Nudge selected event (Shift for 10x)' },
  { keys: ['←', '→'], label: 'Change zoom when a time-axis line is focused' },
  { keys: ['/'], label: 'Focus search' },
  { keys: ['Esc'], label: 'Deselect or close dialog' },
  { keys: ['Alt', 'Drag'], label: 'Drag without snapping' },
];

export const commands = [
  { cmd: 'npm install', label: 'Install dependencies' },
  { cmd: 'npm run dev', label: 'Start the dev server at localhost:5173/TimeLineDraw/' },
  { cmd: 'npm run build', label: 'Type-check and build production assets' },
  { cmd: 'npm run lint', label: 'Run ESLint' },
  { cmd: 'npm run preview', label: 'Preview the production build' },
];

export const dataModel = `{
  "flows": [
    { "id": "f-net", "title": "Network" }
  ],
  "events": [
    {
      "id": "e1",
      "flowId": "f-net",
      "title": "Fetch feed",
      "startMs": 2600,
      "endMs": 4000,
      "color": "#99f6e4",
      "notes": "Paginated, first 20 items"
    }
  ],
  "maxDuration": 6000,
  "zoom": 1,
  "rowHeight": 80,
  "textScale": 100
}`;

export const stack = ['React 19', 'TypeScript', 'Vite 8', 'Tailwind CSS 4', 'Zustand + zundo', 'motion', '@dnd-kit', 'html-to-image'];

export const gallery: Shot[] = [
  shots.timeline,
  shots.empty,
  shots.addFlow,
  shots.addEvent,
  shots.editEvent,
  shots.selectEvent,
  shots.settings,
  shots.styled,
  shots.search,
  shots.fileMenu,
  shots.shortcuts,
  shots.clearAll,
  shots.mobile,
];

export const steps = [
  {
    title: 'Open it',
    body: 'Use the hosted app, nothing to install. Your data stays in your browser.',
    action: { label: 'Open the app', href: site.appUrl },
  },
  {
    title: 'Or run it locally',
    body: 'Requires Node.js 20.19+ or 22.12+ and npm.',
    code: `git clone ${site.repo}.git\ncd TimeLineDraw\nnpm install\nnpm run dev`,
  },
  {
    title: 'Draw your first timeline',
    body: 'Load the sample, or add a flow and double-click its row to add events. Export when you are done.',
  },
];

export const cta = {
  title: 'Your next timeline is a double-click away.',
  body: 'Free, open source and private by design.',
  primary: { label: 'Open the app', href: site.appUrl },
  secondary: { label: 'Star on GitHub', href: site.repo },
};
