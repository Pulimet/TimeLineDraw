import { useEffect } from 'react';
import { useTimelineStore } from '../store/timelineStore';
import { confirmDialog, toast, useUiStore } from '../store/uiStore';

const isTypingTarget = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKeyDown = async (e: KeyboardEvent) => {
      const ui = useUiStore.getState();
      if (ui.confirmRequest || ui.editingEventId || ui.addDialog || isTypingTarget(e.target)) return;

      const store = useTimelineStore.getState();
      const { undo, redo } = useTimelineStore.temporal.getState();
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      const selected = ui.selectedEventId
        ? store.events.find((ev) => ev.id === ui.selectedEventId)
        : undefined;

      if (mod && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && key === 'y') {
        e.preventDefault();
        redo();
      } else if (e.key === '/') {
        e.preventDefault();
        document.getElementById('timeline-search')?.focus();
      } else if (e.key === 'Escape') {
        ui.setSelectedEventId(null);
      } else if (!selected) {
        return;
      } else if (mod && key === 'd') {
        e.preventDefault();
        const id = store.duplicateEvent(selected.id);
        if (id) ui.setSelectedEventId(id);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        ui.setEditingEventId(selected.id);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        const ok = await confirmDialog({
          title: 'Delete event?',
          message: `"${selected.title}" will be removed. You can undo this.`,
          confirmLabel: 'Delete',
          danger: true,
        });
        if (ok) {
          store.removeEvent(selected.id);
          ui.setSelectedEventId(null);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const step = (store.snapStep || 10) * (e.shiftKey ? 10 : 1);
        const delta = e.key === 'ArrowLeft' ? -Math.min(step, selected.startMs) : step;
        if (delta === 0) return;
        const ok = store.updateEvent(selected.id, {
          startMs: selected.startMs + delta,
          endMs: selected.endMs + delta,
        });
        if (!ok) toast('Blocked by a neighboring event.', 'info');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
