import React from 'react';
import { useTimelineStore } from '../../store/timelineStore';

interface TimelineGridProps {
  maxEndTime: number;
  ticks: number[];
  minorStep: number;
}

export const TimelineGrid: React.FC<TimelineGridProps> = ({ maxEndTime, ticks, minorStep }) => {
  const flowColumnWidth = useTimelineStore((s) => s.flowColumnWidth);
  const minorPct = (minorStep / maxEndTime) * 100;

  return (
    <div
      className="pointer-events-none absolute inset-y-0 right-0 z-0 overflow-hidden text-slate-100 dark:text-slate-800/60"
      style={{
        left: flowColumnWidth,
        backgroundImage: `repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px ${minorPct}%)`,
      }}
    >
      {ticks.map((tick) => (
        <div
          key={tick}
          className="absolute inset-y-0 border-l border-slate-200 dark:border-slate-700/70"
          style={{ left: `${(tick / maxEndTime) * 100}%` }}
        />
      ))}
    </div>
  );
};
