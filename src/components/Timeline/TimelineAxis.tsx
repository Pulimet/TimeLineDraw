import React, { useEffect, useRef } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { beginHistoryBatch, useTimelineStore } from '../../store/timelineStore';
import { formatMs } from '../../utils/format';

interface TimelineAxisProps {
  ticks: number[];
  maxEndTime: number;
}

export const TimelineAxis: React.FC<TimelineAxisProps> = ({ ticks, maxEndTime }) => {
  const flowColumnWidth = useTimelineStore((s) => s.flowColumnWidth);
  const setFlowColumnWidth = useTimelineStore((s) => s.setFlowColumnWidth);
  const flows = useTimelineStore((s) => s.flows);
  const setAllFlowsHidden = useTimelineStore((s) => s.setAllFlowsHidden);
  const unit = maxEndTime >= 10000 ? 's' : 'ms';
  const dragRef = useRef<{ startX: number; startWidth: number; batch: ReturnType<typeof beginHistoryBatch> } | null>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      d.batch.run(() => setFlowColumnWidth(d.startWidth + e.pageX - d.startX));
    };
    const onUp = () => {
      if (!dragRef.current) return;
      dragRef.current.batch.end();
      dragRef.current = null;
      document.body.style.cursor = '';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [setFlowColumnWidth]);

  const anyVisible = flows.some((f) => !f.hidden);

  return (
    <div className="relative flex border-b border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/80">
      <div
        className="sticky left-0 z-10 flex shrink-0 items-center justify-between gap-2 border-r border-slate-200 bg-slate-50 px-3 dark:border-slate-800 dark:bg-slate-900"
        style={{ width: flowColumnWidth }}
      >
        <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          Flows <span className="ml-1 rounded-full bg-slate-200 px-1.5 py-px text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">{flows.length}</span>
        </span>
        {flows.length > 0 && (
          <button
            data-export-ignore
            onClick={() => setAllFlowsHidden(anyVisible)}
            className="icon-btn size-7"
            title={anyVisible ? 'Hide all flows' : 'Show all flows'}
          >
            {anyVisible ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        )}
        <div
          data-export-ignore
          title="Drag to resize column"
          className="absolute inset-y-0 right-0 z-20 w-2 translate-x-1/2 cursor-col-resize transition-colors hover:bg-indigo-400/60"
          onPointerDown={(e) => {
            e.preventDefault();
            dragRef.current = { startX: e.pageX, startWidth: flowColumnWidth, batch: beginHistoryBatch() };
            document.body.style.cursor = 'col-resize';
          }}
        />
      </div>
      <div className="relative h-10 grow">
        {ticks.map((tick) => (
          <div
            key={tick}
            className="absolute inset-y-0 border-l border-slate-300 dark:border-slate-700"
            style={{ left: `${(tick / maxEndTime) * 100}%` }}
          >
            <span className="absolute top-1/2 left-1.5 -translate-y-1/2 font-mono text-[11px] whitespace-nowrap text-slate-500 tabular-nums dark:text-slate-400">
              {formatMs(tick, unit)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
