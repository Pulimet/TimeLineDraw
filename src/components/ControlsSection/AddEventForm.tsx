import React, { useState } from 'react';
import { CalendarPlus, Plus } from 'lucide-react';
import { useTimelineStore } from '../../store/timelineStore';
import { toast, useUiStore } from '../../store/uiStore';
import { ColorSwatches } from './ColorPicker';
import { DEFAULT_EVENT_DURATION } from '../../constants/layout';
import { formatMs } from '../../utils/format';

const nextSlot = (flowId: string) => {
  const ends = useTimelineStore.getState().events.filter((e) => e.flowId === flowId).map((e) => e.endMs);
  const start = ends.length ? Math.max(...ends) : 0;
  return { start: String(start), end: String(start + DEFAULT_EVENT_DURATION) };
};

export const AddEventForm: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const flows = useTimelineStore((s) => s.flows);
  const addEvent = useTimelineStore((s) => s.addEvent);

  const [flowId, setFlowId] = useState(() => {
    const last = useUiStore.getState().lastFlowId;
    return flows.some((f) => f.id === last) ? last! : flows[0]?.id ?? '';
  });
  const [title, setTitle] = useState('');
  const [slot, setSlot] = useState(() => nextSlot(flowId));
  const [color, setColor] = useState('#bfdbfe');

  const startMs = Number(slot.start);
  const endMs = Number(slot.end);
  const invalidTimes = !Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs < 0 || endMs <= startMs;

  const handleFlowChange = (id: string) => {
    setFlowId(id);
    setSlot(nextSlot(id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flowId || !title.trim() || invalidTimes) return;
    const added = addEvent({ flowId, title: title.trim(), startMs: Math.round(startMs), endMs: Math.round(endMs), color });
    if (!added) {
      toast('Cannot add: overlaps with an existing event.', 'error');
      return;
    }
    toast(`Event "${title.trim()}" added`, 'success');
    onDone();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 id="add-event-dialog-title" className="flex items-center gap-2 text-base font-semibold">
        <CalendarPlus size={18} className="text-indigo-500" /> New event
      </h2>
      <div>
        <label className="field-label" htmlFor="add-event-title">Title</label>
        <input id="add-event-title" autoFocus className="input-base" placeholder="Event name…"
          value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label className="field-label" htmlFor="add-event-flow">Flow</label>
        <select id="add-event-flow" className="input-base" value={flowId} onChange={(e) => handleFlowChange(e.target.value)}>
          {flows.map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
        <div>
          <label className="field-label" htmlFor="add-event-start">Start (ms)</label>
          <input id="add-event-start" type="number" min={0} className="input-base tabular-nums"
            value={slot.start} onChange={(e) => setSlot((s) => ({ ...s, start: e.target.value }))} />
        </div>
        <div>
          <label className="field-label" htmlFor="add-event-end">End (ms)</label>
          <input id="add-event-end" type="number" min={0} className="input-base tabular-nums"
            value={slot.end} onChange={(e) => setSlot((s) => ({ ...s, end: e.target.value }))} />
        </div>
        <span className="pb-2 font-mono text-xs text-slate-500 tabular-nums">{invalidTimes ? '—' : formatMs(endMs - startMs)}</span>
      </div>
      <div>
        <span className="field-label">Color</span>
        <ColorSwatches value={color} onChange={setColor} />
      </div>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <button type="button" className="btn-secondary" onClick={onDone}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={!title.trim() || invalidTimes}>
          <Plus size={16} /> Add event
        </button>
      </div>
    </form>
  );
};
