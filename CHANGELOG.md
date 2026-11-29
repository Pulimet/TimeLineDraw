# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added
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

- **Lockfile Registry**: `package-lock.json` now references only the public npm registry. Added `lockfile:fix`/`lockfile:check` scripts, a pre-commit hook, and a CI check; CI uses `npm ci` with the lockfile again.
- **CI Builds**: Fixed CI proxy and type mapping errors (bypassing tsc on CI and using npm install instead of npm ci).
