# TimeLineDraw

Interactive timeline editor built with React + TypeScript.

## What it does

- Create, rename, reorder, hide/show, and delete **flows** (rows)
- Add, move (including across flows), resize, edit, duplicate, and delete **events**
- Prevent overlapping events inside the same flow
- Configure timeline max duration and zoom scale
- Resize the flow title column
- Export/import timeline JSON data
- Persist timeline state in `localStorage`
- Undo and redo changes (`Cmd/Ctrl+Z`, `Cmd/Ctrl+Shift+Z`, `Cmd/Ctrl+Y`)
- Clear all flows and events at once

## Tech stack

- React 19 + TypeScript
- Vite
- Tailwind CSS 3.4 (via PostCSS)
- Zustand (`persist` middleware), along with `zundo` for Undo/Redo tracking
- `@dnd-kit` for flow reordering
- `lucide-react` for icons

## Project structure

- `src/store/timelineStore.ts` - global state/actions and persistence
- `src/types/timeline.ts` - core data types (`Flow`, `TimelineEvent`)
- `src/components/` - UI components (rows, events, edit overlay)
  - `ControlsSection/` - forms, settings, color picker, import/export, undo/redo, clear all
  - `Timeline/` - axis and grid
- `src/hooks/useDraggableEvent.ts` - event drag/resize behavior (pointer events)
- `src/hooks/useTimelineLayout.ts` - timeline end time and axis tick calculation
- `src/constants/colors.ts` - predefined event color palette
- `src/utils/` - overlap and drag math helpers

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

1. Add a flow. Double-click its title to rename; use the eye icon to hide/show it; drag the grip to reorder.
2. Add an event to a flow with a title, `startMs` / `endMs`, and a color from the picker popover.
3. Drag the event body to move it horizontally or vertically across different flows.
4. Drag left/right event handles to resize.
5. Hover over an event to reveal Edit, Duplicate, and Delete tools.
6. Drag the right edge of the flow column header (axis row) to resize the flow title column.
7. Use Export/Import to save/load timeline JSON.

## Persistence

State is stored under the key `timeline-storage` in browser `localStorage` (flows, events, max duration, zoom, and flow column width).

Exported JSON contains `flows`, `events`, `maxDuration`, and `zoom`. Import requires `flows` and `events`.

## Deployment

Pushes to `main` deploy to GitHub Pages via `.github/workflows/deploy.yml` (`npm run lockfile:check`, `npm ci`, `npx vite build`; no type-check in CI). Run `npm run build` locally to type-check.
