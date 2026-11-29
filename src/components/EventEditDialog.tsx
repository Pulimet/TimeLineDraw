import React, { useState } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import type { TimelineEvent } from '../types/timeline';
import { useTimelineStore } from '../store/timelineStore';
import { confirmDialog, toast, useUiStore } from '../store/uiStore';
import { Modal } from './ui/Modal';
import { ColorSwatches } from './ControlsSection/ColorPicker';
import { formatMs } from '../utils/format';

const EditForm: React.FC<{ evt: TimelineEvent; onClose: () => void }> = ({ evt, onClose }) => {
  const flows = useTimelineStore((s) => s.flows);
  const updateEvent = useTimelineStore((s) => s.updateEvent);
  const removeEvent = useTimelineStore((s) => s.removeEvent);
  const duplicateEvent = useTimelineStore((s) => s.duplicateEvent);
  const setSelectedEventId = useUiStore((s) => s.setSelectedEventId);

  const [title, setTitle] = useState(evt.title);
  const [flowId, setFlowId] = useState(evt.flowId);
  const [start, setStart] = useState(String(evt.startMs));
  const [end, setEnd] = useState(String(evt.endMs));
  const [color, setColor] = useState(evt.color);
  const [notes, setNotes] = useState(evt.notes ?? '');

  const startMs = Number(start);
  const endMs = Number(end);
  const invalid = !Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs < 0 || endMs <= startMs;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    const ok = updateEvent(evt.id, {
      title: title.trim() || evt.title,
      flowId,
      startMs: Math.round(startMs),
      endMs: Math.round(endMs),
      color,
      notes: notes.trim() || undefined,
    });
    if (!ok) {
      toast('Cannot save: overlaps with another event.', 'error');
      return;
    }
    onClose();
  };

  const handleDelete = async () => {
    const ok = await confirmDialog({ title: 'Delete event?', message: `"${evt.title}" will be removed.`, confirmLabel: 'Delete', danger: true });
    if (ok) {
      removeEvent(evt.id);
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="size-4 shrink-0 rounded-md ring-1 ring-slate-900/10" style={{ backgroundColor: color }} />
        <h2 id="edit-event-title" className="text-base font-semibold">Edit event</h2>
      </div>
      <div>
        <label className="field-label" htmlFor="edit-title">Title</label>
        <input id="edit-title" autoFocus className="input-base" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label className="field-label" htmlFor="edit-flow">Flow</label>
        <select id="edit-flow" className="input-base" value={flowId} onChange={(e) => setFlowId(e.target.value)}>
          {flows.map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
        <div>
          <label className="field-label" htmlFor="edit-start">Start (ms)</label>
          <input id="edit-start" type="number" min={0} className="input-base tabular-nums" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="edit-end">End (ms)</label>
          <input id="edit-end" type="number" min={0} className="input-base tabular-nums" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
        <span className="pb-2 font-mono text-xs text-slate-500 tabular-nums">{invalid ? '—' : formatMs(endMs - startMs)}</span>
      </div>
      <div>
        <span className="field-label">Color</span>
        <ColorSwatches value={color} onChange={setColor} />
      </div>
      <div>
        <label className="field-label" htmlFor="edit-notes">Notes</label>
        <textarea
          id="edit-notes"
          rows={3}
          className="input-base h-auto resize-y py-2"
          placeholder="Optional details, shown in the tooltip"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <button type="button" className="icon-btn hover:text-rose-600" title="Delete event" onClick={handleDelete}>
          <Trash2 size={16} />
        </button>
        <button
          type="button"
          className="icon-btn hover:text-emerald-600"
          title="Duplicate event"
          onClick={() => {
            const id = duplicateEvent(evt.id);
            if (id) {
              setSelectedEventId(id);
              toast('Event duplicated', 'success');
            }
          }}
        >
          <Copy size={16} />
        </button>
        <div className="flex-1" />
        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={invalid}>Save</button>
      </div>
    </form>
  );
};

export const EventEditDialog: React.FC = () => {
  const editingId = useUiStore((s) => s.editingEventId);
  const setEditingEventId = useUiStore((s) => s.setEditingEventId);
  const evt = useTimelineStore((s) => s.events.find((e) => e.id === editingId));
  // Keep the last event so content stays visible during the exit animation.
  const [shown, setShown] = useState(evt);
  if (evt && evt !== shown) setShown(evt);
  const close = () => setEditingEventId(null);

  return (
    <Modal open={!!evt} onClose={close} labelledBy="edit-event-title">
      {shown && <EditForm key={shown.id} evt={shown} onClose={close} />}
    </Modal>
  );
};
