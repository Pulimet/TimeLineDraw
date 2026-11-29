# AI Agent Output Directives
- **Be concise**: Skip pleasantries, apologies, and concluding remarks. Output direct, actionable answers.
- **Token efficiency**: Provide only the minimal code necessary to accomplish the task. Do not rewrite entire files if a simple snippet and instructions suffice unless specifically requested.
- **Avoid redundancy**: Do not explain obvious standard library concepts unless asked.

# Workspace Tech Stack
- Frontend: **React 19**, **TypeScript** (strict)
- Build Tool: **Vite 8** (requires Node.js 20.19+ or 22.12+). `base` is `/TimeLineDraw/` for GitHub Pages.
- Styling: **Tailwind CSS 3.4** via PostCSS (`tailwind.config.js`, `postcss.config.js`). Do not use Tailwind v4 syntax or the `@tailwindcss/vite` plugin.
- State Management: **Zustand** with `persist` (key `timeline-storage`) wrapped by **zundo** `temporal` for undo/redo.
- Drag & Drop: **@dnd-kit** (`core`, `sortable`, `utilities`) for flow reordering only. Event move/resize uses custom pointer handlers in `src/hooks/useDraggableEvent.ts`.
- Icons: **lucide-react**. IDs: **uuid** (`v4`).

# Project Structure
- `src/store/timelineStore.ts`: single store; all state mutations go through its actions.
- `src/types/timeline.ts`: `Flow`, `TimelineEvent`.
- `src/components/`: UI. `ControlsSection/` for forms and toolbar controls, `Timeline/` for axis and grid.
- `src/hooks/`: `useDraggableEvent` (drag/resize), `useTimelineLayout` (max end time, ticks).
- `src/utils/overlap.ts`, `src/utils/dragMath.ts`: pure helpers. `src/constants/colors.ts`: color palette.

# Project Architecture Rules
- Use functional components with hooks.
- Use percentage-based CSS for timeline horizontal positioning and scaling, not fixed pixels. Pixels are fine for fixed UI chrome (e.g. the flow title column width).
- Use `useEffect` sparingly; prefer derived state or Zustand store actions.
- Data structures (`types/timeline.ts`) use milliseconds (`startMs`, `endMs`) for numerical scaling logic.
- Events in the same flow must never overlap. `addEvent`/`updateEvent` enforce this via `hasOverlap` and return `false` on rejection; callers must handle that.
- When adding persisted state, also add it to the `temporal` `partialize` list in the store if it should be undoable, and to `DataExportImport` if it should be exported.
- Reuse existing helpers (`utils/`, `constants/`, hooks) before adding new ones.

# Validation
- `npm run lint` (ESLint) and `npm run build` (`tsc -b && vite build`) must pass before committing. There is no unit test suite.
- CI (`.github/workflows/deploy.yml`) runs `npm run lockfile:check`, `npm ci`, then `npx vite build` on push to `main`, so type errors are caught only locally.

# npm Registry (do not break)
- Local installs use the corporate Artifactory (`~/.npmrc`, e.g. `jfrog-pkg-proxy.it.att.com`, `artifact.it.att.com`). The repo must only reference the public registry.
- Every `resolved` URL in `package-lock.json` must start with `https://registry.npmjs.org/`. npm's default `replace-registry-host=npmjs` routes these through the local Artifactory automatically.
- After any `npm install`/`npm update`, run `npm run lockfile:fix` then `npm run lockfile:check`. The `.githooks/pre-commit` hook (enabled by `npm install` via `prepare`) does this automatically.
- Never commit a project `.npmrc`, registry tokens, or corporate registry URLs. Never delete `package-lock.json` to work around registry issues.

# Documentation
- Update `README.md` when features, scripts, data model, or structure change.
- Add user-facing changes to `CHANGELOG.md` under `[Unreleased]` (Added / Changed / Fixed).

# Workflow Commands
- When the user says **"Deploy"**: run `npm run lint`, `npm run build`, and `npm run lockfile:check`; commit all pending changes on the current branch; then merge into `main` and push to remote `main` (this triggers the GitHub Pages deploy). Stop and report if any check fails or the merge has conflicts.
