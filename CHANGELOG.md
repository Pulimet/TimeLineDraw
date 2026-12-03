# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added
- **Timeline axis zoom**: Drag a time-axis line or use its arrow-key controls to change zoom.
- **Archive flows**: Archive a flow from its row, show/hide the archived list with the header toggle, and unarchive or delete from it. Archived flows are persisted, undoable, and exported.
- **Merge import**: Importing JSON now merges with existing flows; a flow with the same name is overridden.
- **Documentation website**: Astro site at `/TimeLineDraw/docs/` with audience tabs, a guided feature tour, shortcuts, a screenshot gallery with lightbox, and light/dark themes. Screenshots are regenerated with `npm run screenshots` in `website/`.
- **Documentation link**: Added a header link to open the documentation website.
- **Visual settings**: Buttons to auto fit row height and max time (whole seconds), plus toggles to show/hide event duration and from/to range. Persisted, undoable, and exported.
- **README screenshot**: Added `docs/screenshot.png`.
- **Event times**: Events show the duration and, on a separate line below it, the `from → to` range.
- **Row Height**: Global row height (28 to 160 px, default 80 px) via a toolbar slider or by dragging any row's bottom edge. Persisted, undoable, and included in JSON export.
- **Text Size**: Scale flow and event text from 20% to 200%. Persisted, undoable, and included in JSON export.
- **Duplicate Flow**: Copy a flow with all its events; the copy is inserted right after the original.
- **Dark Mode**: System, light, and dark themes with a header toggle; applied before first paint to avoid flashing.
- **Search**: Filter and highlight events by title or notes (`/` to focus), with a match count.
- **Event Edit Dialog**: Edit title, flow, start, end, color, and notes in a modal; notes show in the event tooltip.
- **Snap to Grid**: Optional snapping for drag and resize (Off, 10 ms to 1 s); hold `Alt` to bypass.
- **Keyboard Shortcuts**: Select an event and press `Enter` to edit, `Mod+D` to duplicate, `Delete` to remove, arrow keys to nudge (`Shift` for larger steps), `Esc` to deselect. A shortcuts popover lists them all.
- **Image Export**: Export the timeline as PNG or SVG from the new File menu.
- **Quick Add**: Double-click empty row space to add an event at that time.
- **Show/Hide All Flows**: Toggle every flow's visibility from the timeline header.
- **Sample Timeline**: Load a sample from the empty state.
- **Toasts and Dialogs**: Non-blocking toasts and an animated confirm dialog replace `alert`/`window.confirm`.
- **Flow Column Resizing**: The flow title column can be resized by dragging the edge of its header; the width persists in `localStorage` (not included in JSON export).
- **Flow Visibility**: Added a toggle to hide/show individual flows.
- **Flow Rename**: Double-click a flow title to rename it inline.
- **Flow Deletion Confirmation**: Added a confirmation prompt before deleting a flow and its events.
- **Keyboard Shortcuts**: Undo with `Cmd/Ctrl+Z`, redo with `Cmd/Ctrl+Shift+Z` or `Cmd/Ctrl+Y`.
- **Event Duplication**: Added a 'Duplicate' button when hovering over events that seamlessly clones the event and places it sequentially into the earliest non-overlapping slot.
- **Cross-Flow Drag**: Allowed dragging and dropping events vertically between different flows seamlessly.
- **Undo/Redo**: Integrated `zundo` for state management and created `UndoRedoControls` component.
- **Clear All**: Added functionality and button to clear all flows and events at once.
- **Event Editing**: Added inline editing functionality to draggable events allowing users to directly adjust start and end times and save changes.
- **Event Deletion**: Added a confirmation dialog prompt before deleting an event.
- **Data Export & Import**: Added `DataExportImport` component to Export and Import timeline JSON.
- **Timeline Grid**: Added `TimelineGrid` component for improved timeline visualization.
- **Timeline Settings**: Added `TimelineSettings` component to control zoom and max duration.
- **App Title**: Added `AppTitle` component.
- **Overlap Detection**: Implemented event overlap detection preventing conflicting overlapping elements inside flows.
- **Color Selection**: Added predefined color selection for event customization.
- **Event Handles**: Added resize handles and delete buttons to draggable events.
- **Deployment**: Configured GitHub Pages deployment.
- **License**: Added MIT License for project.

### Changed
- **Flow actions**: Duplicate, hide, archive and delete icons stack in a column that wraps to two columns when the row is short. They overlay the title column on hover and take no space otherwise, so the flow title is never truncated by them.
- **Deployment**: `.github/workflows/pages.yml` replaces `deploy.yml` and builds the app and docs website together into one Pages deploy, using the latest GitHub Actions versions.

- **Event times**: The `from → to` line uses a smaller font and is hidden first when the row is too short, then the duration.
- **Zoom and Max time**: Zoom now ranges from 0.1x to 5x; Max time is a 5 to 30 s slider.
- **Add Flow / Add Event**: The always-visible New flow and New event cards are replaced by toolbar buttons that open them as dialogs. The event dialog preselects the most recently edited or selected flow and its next free slot.
- **Visual Settings**: The settings card is hidden by default and toggled with a Visual settings button, with an expand/collapse animation.
- **UI/UX Redesign**: New card-based layout, sticky glass header, refreshed typography, and animations (via `motion`) for rows, events, dialogs, menus, and toasts. Respects reduced-motion settings.
- **Event Actions on Narrow Events**: When an event is narrower than its Edit/Copy/Delete buttons, the buttons float above the event instead of covering it.
- **Adaptive Time Axis**: Tick spacing adapts to zoom and duration, with minor grid lines.
- **Dependencies**: Upgraded all packages to the latest stable versions (Vite 8, Tailwind CSS 4, ESLint 10, TypeScript 6, lucide-react 1, uuid 14, and more). Tailwind now runs through `@tailwindcss/vite`; PostCSS and Autoprefixer were removed.
- **Bundle Splitting**: React and other vendor code are split into separate chunks.
- **Color Selection Popover UI**: Transformed the static color palette into a dynamic, expandable modal picker to conserve space and enhance the interface flow.
- **Event Edit UI**: Rewrote the inline editing form to sit atop a crisp, shadowed border background, ensuring maximal legibility against multiple underlying flows.
- **Color Selection UI**: Replaced native color inputs with robust inline color swatches and expanded predefined palette to 24 colors.
- **Responsive Design**: Enhanced `DraggableEvent` display by adding inline-size container type, improving duration title, and adjusting time label visibility, including hiding time range labels on smaller screens.
- **UI Improvements**: Refactored the `DraggableEvent` component, improving input sizes, button styles, and the styling for the duration label.
- **Layout Adjustments**: Various padding and alignment fixes across TimelineContainer, App, Controls, and AddFlowForm.
- **Add Event Form**: Refactored AddEventForm to use predefined colors, ref input for better UX focus management, and updated numeric inputs.
- **Component Refactors**: Separated AddFlowForm and AddEventForm, and integrated `useTimelineLayout` and `useDraggableEvent` hooks for logic separation.
- **Performance/State**: Eliminated unnecessary `useEffect` calls in flow ID selection and improved event dragging logic.

### Fixed
- **Floating Event Actions**: Edit/Copy/Delete buttons shown above narrow events no longer disappear when the pointer moves onto them (the previous row's resize strip was intercepting the hover).
- **Event Times at Small Text Sizes**: Duration and start/end times are shown whenever they fit, based on the actual event width, row height and text size, instead of fixed pixel thresholds. Flow stats text now scales with text size too.
- **Event Copy Title**: Duplicating an event keeps its original title instead of appending "(Copy)".
- **Security Audit**: Resolved all `npm audit` vulnerabilities (vite, uuid, zod, launch-editor).
- **Invalid Event Times**: Updates with an end time at or before the start time are rejected.
- **Lockfile Registry**: `package-lock.json` now references only the public npm registry. Added `lockfile:fix`/`lockfile:check` scripts, a pre-commit hook, and a CI check; CI uses `npm ci` with the lockfile again.
- **CI Builds**: Fixed CI proxy and type mapping errors (bypassing tsc on CI and using npm install instead of npm ci).
