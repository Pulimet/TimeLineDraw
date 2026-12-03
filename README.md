# TimeLineDraw

Interactive timeline editor built with React + TypeScript.

- **App:** https://pulimet.github.io/TimeLineDraw/
- **Documentation website:** https://pulimet.github.io/TimeLineDraw/docs/

![TimeLineDraw screenshot](docs/screenshot.png)

## What it does

- Add flows and events from **New flow** / **New event** buttons that open dialogs
- Create, rename, reorder, duplicate, hide/show (individually or all), and delete **flows** (rows)
- Add, move (including across flows), resize, edit, duplicate, and delete **events**; add notes shown in tooltips
- Prevent overlapping events inside the same flow
- Configure, in a collapsible **Visual settings** panel (hidden by default), max time (5 to 30 s slider), zoom (0.1x to 5x), **row height** (28 to 160 px, default 80), **text size** (20% to 200%), and snap-to-grid
- Resize rows by dragging any row's bottom edge, resize the flow title column by dragging its header edge, and zoom by dragging a time-axis line
- Search events by title or notes
- Light, dark, and system themes, with animations that respect reduced-motion settings
- Export/import timeline JSON; export the timeline as PNG or SVG
- Persist timeline state in `localStorage`
- Undo and redo changes, plus keyboard shortcuts (see below)
- Clear all flows and events at once, or load a sample timeline

## Tech stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4 (via `@tailwindcss/vite`)
- `motion` for animations
- Zustand (`persist` middleware), along with `zundo` for Undo/Redo tracking
- `@dnd-kit` for flow reordering
- `html-to-image` for PNG/SVG export
- `lucide-react` for icons

## Project structure

- `src/store/timelineStore.ts` - persisted state/actions (data and view settings) with undo history
- `src/store/uiStore.ts` - transient UI state: selection, editing, search, toasts, confirm dialog
- `src/types/timeline.ts` - core data types (`Flow`, `TimelineEvent`, `ThemePreference`)
- `src/components/` - UI components (rows, events, edit dialog, empty state)
  - `ControlsSection/` - add-flow/add-event dialog forms, visual settings panel, color picker, file menu, search, theme, shortcuts, undo/redo, clear all
  - `Timeline/` - axis and grid
  - `ui/` - modal, popover, toaster, confirm dialog
- `src/hooks/` - `useDraggableEvent` (drag/resize/snap), `useTimelineLayout` (adaptive ticks), `useKeyboardShortcuts`, `useTheme`
- `src/constants/` - color palette, layout limits, shortcuts, sample data
- `src/utils/` - overlap, drag math, formatting, import validation, class merging
- `website/` - Astro documentation website (see [Documentation website](#documentation-website))

## Data model

All timeline positioning uses milliseconds:

- `startMs`: event start time in ms
- `endMs`: event end time in ms

```ts
interface Flow {
  id: string;
  title: string;
  hidden?: boolean;
}

interface TimelineEvent {
  id: string;
  flowId: string;
  title: string;
  startMs: number;
  endMs: number;
  color: string;
  notes?: string;
}
```

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+ (required by Vite 8)
- npm

### Install

```bash
npm install
```

### Run dev server

```bash
npm run dev
```

Open the URL shown by Vite (typically `http://localhost:5173/TimeLineDraw/`, because `base` is set for GitHub Pages).

## Available scripts

```bash
npm run dev      # start local dev server
npm run build    # type-check and build production assets
npm run preview  # preview production build locally
npm run lint     # run ESLint
npm run lockfile:fix    # rewrite private registry URLs in package-lock.json to registry.npmjs.org
npm run lockfile:check  # fail if package-lock.json references a non-public registry
```

## npm registry

Local installs may use a corporate registry configured in `~/.npmrc`. The committed `package-lock.json` must only reference `https://registry.npmjs.org/`; npm (`replace-registry-host=npmjs`, the default) still routes those downloads through your configured registry. `npm install` enables a pre-commit hook (`.githooks/pre-commit`) that normalizes the lockfile automatically, and CI fails on private URLs.

## Usage

1. Add a flow. Double-click its title to rename; hover it to duplicate, hide/show, or delete; drag the grip to reorder.
2. Add an event with the form, or double-click empty row space to add one at that time.
3. Drag the event body to move it horizontally or vertically across flows. Drag its left/right handles to resize. Hold `Alt` to bypass snapping.
4. Hover or select an event to reveal Edit, Duplicate, and Delete. On narrow events the buttons appear above the event.
5. Use the view toolbar to change zoom, row height, text size, and snap. Drag a time-axis line to zoom, or a row's bottom edge to resize all rows. Focus a time-axis line and use the arrow keys to adjust zoom.
6. Use the **File** menu to import (merges by flow name; same name overrides) or export JSON, and the header archive toggle to manage archived flows. Export a PNG/SVG image.

### Keyboard shortcuts

| Action | Keys |
| --- | --- |
| Undo / redo | `Cmd/Ctrl+Z` / `Cmd/Ctrl+Shift+Z` or `Cmd/Ctrl+Y` |
| Focus search | `/` |
| Edit selected event | `Enter` |
| Duplicate selected event | `Cmd/Ctrl+D` |
| Delete selected event | `Delete` / `Backspace` |
| Nudge selected event | Left/Right arrows (`Shift` for larger steps) |
| Zoom at a focused time-axis line | Left/Right arrows |
| Deselect / close | `Esc` |

## Persistence

State is stored under the key `timeline-storage` in browser `localStorage` (flows, events, max duration, zoom, flow column width, row height, text size, snap step, and theme).

Exported JSON contains `flows`, `events`, `archivedFlows`, `archivedEvents`, `maxDuration`, `zoom`, `rowHeight`, and `textScale`. Import requires `flows` and `events` (archived lists optional) and merges them into the current data; imported view settings are ignored.

## Documentation website

The docs site lives in `website/` (Astro, static, vanilla TypeScript) and is served at `/TimeLineDraw/docs/`. It has its own `package.json` and lockfile.

```bash
cd website
npm install
npm run dev          # http://localhost:4321/TimeLineDraw/docs/
npm run build        # static build into website/dist
npm run preview      # preview the build
npm run screenshots  # regenerate all app screenshots (light + dark)
```

- **Copy:** all text, links, stats, audience tabs, tour steps, shortcuts and gallery captions live in `website/src/data/content.ts`.
- **Theme tokens:** `website/src/styles/global.css` (`:root` and `:root[data-theme='dark']`), mirroring the app palette.
- **Screenshots:** `website/scripts/screenshots.mjs` starts the app with Vite, seeds placeholder data into `localStorage`, and captures every scene in light and dark mode with Playwright. It writes 1x and 2x WebP files to `website/public/screenshots/`. Pass scene names to regenerate only some (`npm run screenshots -- timeline search`). If the Playwright Chromium download is blocked, use local Chrome: `PW_CHANNEL=chrome npm run screenshots`. Only use placeholder data; view every image before committing. Screenshots are not part of the normal build.
- **Lockfile:** after installing in `website/`, run `npm run lockfile:fix` there (the pre-commit hook also normalizes `website/package-lock.json`).

## Deployment

Pushes to `main` that touch the app or `website/` deploy to GitHub Pages via `.github/workflows/pages.yml`. It checks both lockfiles, builds the app (`npm ci`, `npx vite build`; no type-check in CI) and the docs site (`website/`: `npm ci`, `npm run build`), copies the docs into `dist/docs/`, and deploys `dist`. It can also be run manually (workflow_dispatch). Run `npm run build` locally to type-check.
