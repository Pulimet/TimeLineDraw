import React, { useRef } from 'react';
import { Magnet, MoveHorizontal, Maximize2, RotateCcw, Rows3, Timer, Type } from 'lucide-react';
import { beginHistoryBatch, useTimelineStore } from '../../store/timelineStore';
import { ROW_HEIGHT, SNAP_OPTIONS, fitRowHeight, TEXT_SCALE } from '../../constants/layout';
import { formatMs } from '../../utils/format';

interface RangeFieldProps {
  icon: React.ReactNode;
  label: string;
  display: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}

const RangeField: React.FC<RangeFieldProps> = ({ icon, label, display, min, max, step, value, onChange }) => {
  const batchRef = useRef<ReturnType<typeof beginHistoryBatch> | null>(null);
  const endBatch = () => {
    batchRef.current?.end();
    batchRef.current = null;
  };

  return (
    <label className="flex min-w-40 flex-1 flex-col gap-1.5">
      <span className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
        <span className="flex items-center gap-1.5">{icon}{label}</span>
        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
          {display}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={() => { batchRef.current = beginHistoryBatch(); }}
        onPointerUp={endBatch}
        onBlur={endBatch}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (batchRef.current) batchRef.current.run(() => onChange(v));
          else onChange(v);
        }}
        className="h-1.5 w-full cursor-pointer"
      />
    </label>
  );
};

export const TimelineSettings: React.FC = () => {
  const maxDuration = useTimelineStore((s) => s.maxDuration);
  const setMaxDuration = useTimelineStore((s) => s.setMaxDuration);
  const zoom = useTimelineStore((s) => s.zoom);
  const setZoom = useTimelineStore((s) => s.setZoom);
  const rowHeight = useTimelineStore((s) => s.rowHeight);
  const setRowHeight = useTimelineStore((s) => s.setRowHeight);
  const textScale = useTimelineStore((s) => s.textScale);
  const setTextScale = useTimelineStore((s) => s.setTextScale);
  const snapStep = useTimelineStore((s) => s.snapStep);
  const setSnapStep = useTimelineStore((s) => s.setSnapStep);
  const showDuration = useTimelineStore((s) => s.showDuration);
  const setShowDuration = useTimelineStore((s) => s.setShowDuration);
  const showRange = useTimelineStore((s) => s.showRange);
  const setShowRange = useTimelineStore((s) => s.setShowRange);
  const fitMaxDuration = useTimelineStore((s) => s.fitMaxDuration);
  const resetView = useTimelineStore((s) => s.resetView);

  const isDefault = zoom === 1 && rowHeight === ROW_HEIGHT.default && textScale === TEXT_SCALE.default;

  return (
    <section className="card flex flex-wrap items-end gap-x-6 gap-y-4 px-4 py-3">
      <div className="flex min-w-40 flex-1 items-end gap-2">
        <RangeField icon={<Timer size={14} />} label="Max time" display={`${maxDuration / 1000}s`}
          min={5000} max={30000} step={1000} value={maxDuration} onChange={setMaxDuration} />
        <button type="button" className="icon-btn" title="Fit max time to events (whole seconds)" onClick={fitMaxDuration}>
          <Maximize2 size={16} />
        </button>
      </div>
      <RangeField icon={<MoveHorizontal size={14} />} label="Zoom" display={`${zoom.toFixed(1)}x`}
        min={0.1} max={5} step={0.1} value={zoom} onChange={setZoom} />
      <div className="flex min-w-40 flex-1 items-end gap-2">
        <RangeField icon={<Rows3 size={14} />} label="Row height" display={`${rowHeight}px`}
          min={ROW_HEIGHT.min} max={ROW_HEIGHT.max} step={1} value={rowHeight} onChange={setRowHeight} />
        <button type="button" className="icon-btn" title="Fit row height to event content"
          onClick={() => setRowHeight(fitRowHeight(textScale, showDuration, showRange))}>
          <Maximize2 size={16} />
        </button>
      </div>
      <RangeField icon={<Type size={14} />} label="Text size" display={`${textScale}%`}
        min={TEXT_SCALE.min} max={TEXT_SCALE.max} step={5} value={textScale} onChange={setTextScale} />
      <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={showDuration} onChange={(e) => setShowDuration(e.target.checked)} /> Duration
        </label>
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={showRange} onChange={(e) => setShowRange(e.target.checked)} /> From/to
        </label>
      </div>
      <div className="flex items-end gap-2">
        <label className="flex w-32 flex-col gap-1.5">
          <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Magnet size={14} /> Snap
          </span>
          <select className="input-base h-8" value={snapStep} onChange={(e) => setSnapStep(Number(e.target.value))}>
            {SNAP_OPTIONS.map((s) => <option key={s} value={s}>{s === 0 ? 'Off' : formatMs(s)}</option>)}
          </select>
        </label>
        <button
          type="button"
          className="icon-btn"
          title="Reset zoom, row height and text size"
          disabled={isDefault}
          onClick={resetView}
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </section>
  );
};
