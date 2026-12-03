# AI Agent Output Directives
- **Be concise**: Skip pleasantries, apologies, and concluding remarks. Output direct, actionable answers.
- **Token efficiency**: Provide only the minimal code necessary to accomplish the task. Do not rewrite entire files if a simple snippet and instructions suffice unless specifically requested.
- **Avoid redundancy**: Do not explain obvious standard library concepts unless asked.

# Workspace Tech Stack
- Frontend: **React 19**, **TypeScript** (strict)
- Build Tool: **Vite 8** (requires Node.js 20.19+ or 22.12+). `base` is `/TimeLineDraw/` for GitHub Pages.
- Styling: **Tailwind CSS 4** via `@tailwindcss/vite` (no `tailwind.config.js`/PostCSS). Theme tokens, the `dark` custom variant, and shared utilities (`card`, `input-base`, `field-label`, `icon-btn`, `btn-primary`, `btn-secondary`) live in `src/index.css`. Merge classes with `cn()` from `src/utils/cn.ts`.
- Animation: **motion** (`import { motion, AnimatePresence } from 'motion/react'`). The app is wrapped in `MotionConfig reducedMotion="user"`.
- Theme: light/dark via the `dark` class on `<html>` (`useTheme`), with an inline script in `index.html` to avoid flashing.
- State Management: **Zustand** with `persist` (key `timeline-storage`) wrapped by **zundo** `temporal` for undo/redo.
- Drag & Drop: **@dnd-kit** (`core`, `sortable`, `utilities`) for flow reordering only. Event move/resize uses custom pointer handlers in `src/hooks/useDraggableEvent.ts`.
- Icons: **lucide-react**. IDs: **uuid** (`v4`).

# Project Structure
- `src/store/timelineStore.ts`: persisted, undoable data and view settings (`rowHeight`, `textScale`, `snapStep`, `theme`); all mutations go through its actions. Wrap continuous gestures (drag, sliders) in `beginHistoryBatch()` so they produce one undo step.
- `src/store/uiStore.ts`: transient UI state (selection, editing event, search, toasts, confirm). Use `toast()` and `await confirmDialog()` instead of `alert`/`window.confirm`.
- `src/types/timeline.ts`: `Flow`, `TimelineEvent`, `ThemePreference`.
- `src/components/`: UI. `ControlsSection/` for forms (shown in dialogs from the `Controls` toolbar) and header/toolbar controls, `Timeline/` for axis and grid, `ui/` for primitives (`Modal`, `Popover`, `Toaster`, `ConfirmDialog`). Time-axis lines support drag and keyboard zoom through the persisted `zoom` action.
- `src/hooks/`: `useDraggableEvent` (drag/resize/snap), `useTimelineLayout` (max end time, adaptive ticks), `useKeyboardShortcuts`, `useTheme`.
- `src/utils/`: pure helpers (`overlap`, `dragMath`, `format`, `importData`, `cn`). `src/constants/`: `colors`, `layout` (size limits, `clamp`), `shortcuts`, `sample`.

# Project Architecture Rules
- Use functional components with hooks.
- Use percentage-based CSS for timeline horizontal positioning and scaling, not fixed pixels. Pixels are fine for fixed UI chrome (e.g. the flow title column width, row height).
- Scale flow/event text with `calc(<px> * var(--text-scale))`; the variable is set on the timeline root.
- Mark interactive overlays that must not appear in image exports with `data-export-ignore`.
- Component files must export only components (react-refresh lint rule); put shared helpers in `utils/` or `constants/`.
- Use `useEffect` sparingly; prefer derived state or Zustand store actions.
- Data structures (`types/timeline.ts`) use milliseconds (`startMs`, `endMs`) for numerical scaling logic.
- Events in the same flow must never overlap. `addEvent`/`updateEvent` enforce this via `hasOverlap` and return `false` on rejection; callers must handle that.
- When adding persisted state, also add it to the `temporal` `partialize` list in the store if it should be undoable, and to `DataExportImport`/`utils/importData.ts` if it should be exported.
- Reuse existing helpers (`utils/`, `constants/`, hooks) before adding new ones.

# Validation
- `npm run lint` (ESLint) and `npm run build` (`tsc -b && vite build`) must pass before committing. There is no unit test suite.
- CI (`.github/workflows/pages.yml`) checks both lockfiles, runs `npm ci` and `npx vite build` for the app, builds `website/`, copies it into `dist/docs/`, and deploys on push to `main`, so app type errors are caught only locally.

# npm Registry (do not break)
- Local installs use the corporate Artifactory (`~/.npmrc`, e.g. `jfrog-pkg-proxy.it.att.com`, `artifact.it.att.com`). The repo must only reference the public registry.
- Every `resolved` URL in `package-lock.json` must start with `https://registry.npmjs.org/`. npm's default `replace-registry-host=npmjs` routes these through the local Artifactory automatically.
- After any `npm install`/`npm update`, run `npm run lockfile:fix` then `npm run lockfile:check`. The `.githooks/pre-commit` hook (enabled by `npm install` via `prepare`) does this automatically.
- Never commit a project `.npmrc`, registry tokens, or corporate registry URLs. Never delete `package-lock.json` to work around registry issues.

# Documentation
- Update `README.md` when features, scripts, data model, or structure change.
- Add user-facing changes to `CHANGELOG.md` under `[Unreleased]` (Added / Changed / Fixed).

# Documentation Website (`website/`)
- Astro static site served at `/TimeLineDraw/docs/` (`base` in `website/astro.config.mjs`), with its own `package.json`, lockfile and `.npmrc`. Root ESLint ignores it; validate with `cd website && npm run build`.
- Preview with `cd website && npm run dev`. All copy lives in `website/src/data/content.ts`; theme tokens in `website/src/styles/global.css`.
- Regenerate screenshots with `cd website && npm run screenshots` (`PW_CHANNEL=chrome` to use local Chrome; scene names as args to limit). Use placeholder data only and view every image before committing.
- After installing in `website/`, run `npm run lockfile:fix` there.

# Workflow Commands
- When the user says **"Deploy"**: run `npm run lint`, `npm run build`, and `npm run lockfile:check`; commit all pending changes on the current branch; then merge into `main` and push to remote `main` (this triggers the GitHub Pages deploy). Stop and report if any check fails or the merge has conflicts.
