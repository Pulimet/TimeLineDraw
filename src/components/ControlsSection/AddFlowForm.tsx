import React, { useState } from 'react';
import { Layers, Plus } from 'lucide-react';
import { useTimelineStore } from '../../store/timelineStore';
import { toast } from '../../store/uiStore';

export const AddFlowForm: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const addFlow = useTimelineStore((s) => s.addFlow);
  const [title, setTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addFlow(title.trim());
    toast(`Flow "${title.trim()}" added`, 'success');
    onDone();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 id="add-flow-title" className="flex items-center gap-2 text-base font-semibold">
        <Layers size={18} className="text-indigo-500" /> New flow
      </h2>
      <div>
        <label className="field-label" htmlFor="add-flow-name">Name</label>
        <input
          id="add-flow-name"
          autoFocus
          className="input-base"
          placeholder="Flow name…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <button type="button" className="btn-secondary" onClick={onDone}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={!title.trim()}>
          <Plus size={16} /> Add flow
        </button>
      </div>
    </form>
  );
};
