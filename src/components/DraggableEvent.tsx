import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Copy, Pencil, Trash2 } from 'lucide-react';
import type { TimelineEvent } from '../types/timeline';
import { useTimelineStore } from '../store/timelineStore';
import { confirmDialog, toast, useUiStore } from '../store/uiStore';
import { useDraggableEvent } from '../hooks/useDraggableEvent';
import { cn } from '../utils/cn';
import { formatMs } from '../utils/format';
import { EVENT_RANGE_PX, timesTextWidth } from '../constants/layout';

interface DraggableEventProps {
  evt: TimelineEvent;
  maxEndTime: number;
  events: TimelineEvent[];
  showDuration: boolean;
  showRange: boolean;
}

const ActionButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className, ...props }) => (
  <button
    type="button"
    className={cn('flex size-6 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-900/10', className)}
    {...props}
  />
);

export const DraggableEvent: React.FC<DraggableEventProps> = ({ evt, maxEndTime, events, showDuration, showRange }) => {
  const removeEvent = useTimelineStore((s) => s.removeEvent);
  const duplicateEvent = useTimelineStore((s) => s.duplicateEvent);
  const isSelected = useUiStore((s) => s.selectedEventId === evt.id);
  const query = useUiStore((s) => s.searchQuery.trim().toLowerCase());
  const setEditingEventId = useUiStore((s) => s.setEditingEventId);
  const setSelectedEventId = useUiStore((s) => s.setSelectedEventId);
  const textScale = useTimelineStore((s) => s.textScale);
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { dragMode, dragOffsetY, currentStart, currentEnd, handlePointerDown } =
    useDraggableEvent({ evt, maxEndTime, events, containerRef });

  const matches =
    !query || evt.title.toLowerCase().includes(query) || !!evt.notes?.toLowerCase().includes(query);
  const color = evt.color || '#bfdbfe';
  const durationText = formatMs(currentEnd - currentStart);
  const rangeText = `${formatMs(currentStart)} → ${formatMs(currentEnd)}`;

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const id = duplicateEvent(evt.id);
    if (id) setSelectedEventId(id);
    else toast('Could not duplicate event.', 'error');
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await confirmDialog({
      title: 'Delete event?',
      message: `"${evt.title}" will be removed. You can undo this.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (ok) removeEvent(evt.id);
  };

  return (
    <motion.div
      ref={containerRef}
      data-event-id={evt.id}
      onPointerDown={(e) => handlePointerDown(e, 'move')}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setEditingEventId(evt.id);
      }}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: matches ? 1 : 0.25, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.18 }}
      style={{
        left: `${(currentStart / maxEndTime) * 100}%`,
        width: `${Math.max(((currentEnd - currentStart) / maxEndTime) * 100, 0.3)}%`,
        y: dragOffsetY,
        backgroundColor: color,
        boxShadow: `inset 3px 0 0 color-mix(in srgb, ${color} 55%, #0f172a)`,
      }}
      title={`${evt.title}\n${formatMs(currentStart)} → ${formatMs(currentEnd)} (${formatMs(currentEnd - currentStart)})${evt.notes ? `\n\n${evt.notes}` : ''}`}
      className={cn(
        '@container group/event absolute top-1 bottom-1 rounded-lg text-slate-900 select-none',
        'outline outline-1 -outline-offset-1 outline-slate-900/10',
        dragMode
          ? 'z-[6] cursor-grabbing shadow-xl outline-2 outline-indigo-500/70 touch-none'
          : 'z-[1] cursor-grab transition-[left,width,box-shadow,outline-color] duration-200 hover:z-[5] hover:shadow-lg hover:shadow-slate-900/10',
        isSelected && !dragMode && 'z-[4] outline-2 outline-offset-1 outline-indigo-500',
        query && matches && !isSelected && 'outline-2 outline-offset-1 outline-amber-400'
      )}
    >
      <div className="pointer-events-none absolute inset-0 rounded-lg bg-linear-to-b from-white/45 to-white/0" />

      <div className="pointer-events-none relative flex h-full min-w-0 flex-col items-center justify-center overflow-hidden px-2">
        <span
          className="max-w-full truncate leading-tight font-semibold"
          style={{ fontSize: 'calc(12px * var(--text-scale, 1))' }}
        >
          {evt.title}
        </span>
        {showDuration && width >= timesTextWidth(durationText, textScale) && (
          <span
            className="mt-0.5 max-w-full truncate font-mono leading-tight text-slate-700/80 tabular-nums"
            style={{ fontSize: 'calc(9px * var(--text-scale, 1))' }}
          >
            {durationText}
          </span>
        )}
        {showDuration && showRange && width >= timesTextWidth(rangeText, textScale, EVENT_RANGE_PX) && (
          <span
            className="max-w-full truncate font-mono leading-tight text-slate-700/70 tabular-nums"
            style={{ fontSize: 'calc(7px * var(--text-scale, 1))' }}
          >
            {rangeText}
          </span>
        )}
      </div>

      {!dragMode && (
        <div
          data-export-ignore
          className={cn(
            'absolute top-0.5 right-0.5 z-10 opacity-0 transition-opacity duration-150',
            'pointer-events-none group-hover/event:pointer-events-auto group-hover/event:opacity-100',
            isSelected && 'pointer-events-auto opacity-100',
            // Narrow events: float the actions above the event instead of covering it.
            '@max-[100px]:top-auto @max-[100px]:right-auto @max-[100px]:bottom-full @max-[100px]:left-1/2 @max-[100px]:-translate-x-1/2 @max-[100px]:pb-1'
          )}
        >
          <div className="flex items-center gap-px rounded-lg bg-white/90 p-0.5 shadow-md ring-1 ring-slate-900/10 backdrop-blur-sm">
            <ActionButton title="Edit (Enter)" onClick={(e) => { e.stopPropagation(); setEditingEventId(evt.id); }} className="hover:text-indigo-600">
              <Pencil size={12} />
            </ActionButton>
            <ActionButton title="Duplicate (Mod+D)" onClick={handleDuplicate} className="hover:text-emerald-600">
              <Copy size={12} />
            </ActionButton>
            <ActionButton title="Delete (Del)" onClick={handleDelete} className="hover:text-rose-600">
              <Trash2 size={12} />
            </ActionButton>
          </div>
        </div>
      )}

      {(['resize-left', 'resize-right'] as const).map((mode) => (
        <div
          key={mode}
          data-export-ignore
          onPointerDown={(e) => handlePointerDown(e, mode)}
          className={cn(
            'absolute inset-y-0 z-[5] flex w-2 cursor-ew-resize items-center justify-center opacity-0 transition-opacity group-hover/event:opacity-100 @max-[28px]:w-1',
            mode === 'resize-left' ? 'left-0' : 'right-0'
          )}
        >
          <span className="h-1/2 max-h-5 w-1 rounded-full bg-slate-900/30" />
        </div>
      ))}

      {dragMode && (
        <span className="pointer-events-none absolute -top-7 left-1/2 z-50 -translate-x-1/2 rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[10px] whitespace-nowrap text-white shadow-lg dark:bg-white dark:text-slate-900">
          {formatMs(currentStart)} → {formatMs(currentEnd)}
        </span>
      )}
    </motion.div>
  );
};
