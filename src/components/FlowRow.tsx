import React, { useEffect, useRef, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AnimatePresence, motion } from 'motion/react';
import { Archive, CopyPlus, Eye, EyeOff, GripVertical, Trash2 } from 'lucide-react';
import type { Flow, TimelineEvent } from '../types/timeline';
import { beginHistoryBatch, useTimelineStore } from '../store/timelineStore';
import { confirmDialog, toast, useUiStore } from '../store/uiStore';
import { DraggableEvent } from './DraggableEvent';
import { calculateBestStart, snapTo } from '../utils/dragMath';
import { DEFAULT_EVENT_DURATION, HIDDEN_ROW_HEIGHT, fitRowHeight } from '../constants/layout';
import { PREDEFINED_COLORS } from '../constants/colors';
import { formatMs } from '../utils/format';
import { cn } from '../utils/cn';

interface FlowRowProps {
  flow: Flow;
  events: TimelineEvent[];
  maxEndTime: number;
  /** Number of visible rows up to and including this one; keeps the resize edge under the cursor. */
  visibleRowsThrough: number;
}

export const FlowRow: React.FC<FlowRowProps> = ({ flow, events, maxEndTime, visibleRowsThrough }) => {
  const removeFlow = useTimelineStore((s) => s.removeFlow);
  const archiveFlow = useTimelineStore((s) => s.archiveFlow);
  const duplicateFlow = useTimelineStore((s) => s.duplicateFlow);
  const updateFlowTitle = useTimelineStore((s) => s.updateFlowTitle);
  const toggleFlowVisibility = useTimelineStore((s) => s.toggleFlowVisibility);
  const addEvent = useTimelineStore((s) => s.addEvent);
  const flowColumnWidth = useTimelineStore((s) => s.flowColumnWidth);
  const rowHeight = useTimelineStore((s) => s.rowHeight);
  const textScale = useTimelineStore((s) => s.textScale);
  const durationEnabled = useTimelineStore((s) => s.showDuration);
  const rangeEnabled = useTimelineStore((s) => s.showRange);
  const setRowHeight = useTimelineStore((s) => s.setRowHeight);
  const snapStep = useTimelineStore((s) => s.snapStep);
  const totalEvents = useTimelineStore((s) => s.events.length);
  const setSelectedEventId = useUiStore((s) => s.setSelectedEventId);
  const setEditingEventId = useUiStore((s) => s.setEditingEventId);

  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(flow.title);
  const inputRef = useRef<HTMLInputElement>(null);
  const resizeRef = useRef<{ startY: number; startHeight: number; batch: ReturnType<typeof beginHistoryBatch> } | null>(null);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: flow.id });

  useEffect(() => {
    if (isRenaming) inputRef.current?.select();
  }, [isRenaming]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const r = resizeRef.current;
      if (!r) return;
      r.batch.run(() => setRowHeight(r.startHeight + (e.pageY - r.startY) / visibleRowsThrough));
    };
    const onUp = () => {
      if (!resizeRef.current) return;
      resizeRef.current.batch.end();
      resizeRef.current = null;
      document.body.style.cursor = '';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [setRowHeight, visibleRowsThrough]);

  const commitRename = () => {
    const trimmed = renameValue.trim();
    if (trimmed && trimmed !== flow.title) updateFlowTitle(flow.id, trimmed);
    setIsRenaming(false);
  };

  const handleDelete = async () => {
    const ok = await confirmDialog({
      title: `Delete "${flow.title}"?`,
      message: events.length
        ? `This flow and its ${events.length} event${events.length === 1 ? '' : 's'} will be removed. You can undo this.`
        : 'This flow will be removed. You can undo this.',
      confirmLabel: 'Delete flow',
      danger: true,
    });
    if (ok) removeFlow(flow.id);
  };

  const handleArchive = () => {
    archiveFlow(flow.id);
    toast(`Archived "${flow.title}"`, 'success');
  };

  const handleDuplicate = () => {
    duplicateFlow(flow.id);
    toast(`Duplicated "${flow.title}"`, 'success');
  };

  const handleRowDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickedMs = ((e.clientX - rect.left) / rect.width) * maxEndTime;
    const start = Math.round(
      calculateBestStart(snapTo(clickedMs, snapStep || 10), DEFAULT_EVENT_DURATION, events, '')
    );
    const id = addEvent({
      flowId: flow.id,
      title: 'New event',
      startMs: start,
      endMs: start + DEFAULT_EVENT_DURATION,
      color: PREDEFINED_COLORS[totalEvents % PREDEFINED_COLORS.length],
    });
    if (!id) {
      toast('No free space here for a new event.', 'error');
      return;
    }
    setSelectedEventId(id);
    setEditingEventId(id);
  };

  const hidden = flow.hidden ?? false;
  const height = hidden ? HIDDEN_ROW_HEIGHT : rowHeight;
  const busyMs = events.reduce((sum, e) => sum + (e.endMs - e.startMs), 0);
  const showStats = !hidden && rowHeight >= 44;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition, height }}
      className={cn(
        'group/row relative border-b border-slate-100 transition-[height] duration-150 dark:border-slate-800/70',
        // Lift the hovered row so event toolbars floating above it aren't covered by the previous row.
        isDragging ? 'z-20 shadow-xl' : 'hover:z-[11]'
      )}
    >
      <motion.div
        className={cn(
          'flex h-full',
          hidden ? 'bg-slate-50/80 dark:bg-slate-900/40' : 'hover:bg-indigo-50/30 dark:hover:bg-indigo-500/[0.03]'
        )}
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 16 }}
        transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
      >
        <div
          className={cn(
            'sticky left-0 z-10 flex shrink-0 items-center gap-1 border-r border-slate-200 bg-white pr-1.5 pl-1 dark:border-slate-800 dark:bg-slate-900',
            hidden && 'bg-slate-50 dark:bg-slate-900'
          )}
          style={{ width: flowColumnWidth }}
        >
          <button
            {...attributes}
            {...listeners}
            data-export-ignore
            className="flex h-7 w-5 shrink-0 cursor-grab touch-none items-center justify-center rounded text-slate-300 transition hover:bg-slate-100 hover:text-slate-500 active:cursor-grabbing dark:text-slate-600 dark:hover:bg-slate-800"
            title="Drag to reorder"
          >
            <GripVertical size={14} />
          </button>
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            {isRenaming ? (
              <input
                ref={inputRef}
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename();
                  if (e.key === 'Escape') setIsRenaming(false);
                }}
                className="input-base h-7 px-1.5"
                style={{ fontSize: 'calc(13px * var(--text-scale, 1))' }}
              />
            ) : (
              <span
                className={cn('truncate leading-tight font-medium text-slate-800 dark:text-slate-100', hidden && 'text-slate-400 dark:text-slate-500')}
                style={{ fontSize: 'calc(13px * var(--text-scale, 1))' }}
                title={`${flow.title}\nDouble-click to rename`}
                onDoubleClick={() => {
                  setRenameValue(flow.title);
                  setIsRenaming(true);
                }}
              >
                {flow.title}
              </span>
            )}
            {showStats && !isRenaming && (
              <span
                className="truncate text-slate-400 tabular-nums dark:text-slate-500"
                style={{ fontSize: 'calc(10px * var(--text-scale, 1))' }}
              >
                {events.length} event{events.length === 1 ? '' : 's'} · {formatMs(busyMs)}
              </span>
            )}
          </div>
          <div
            data-export-ignore
            className={cn(
              'pointer-events-none absolute inset-y-0 right-1 flex flex-col flex-wrap-reverse content-start items-center justify-center rounded-md bg-white/95 opacity-0 transition-opacity dark:bg-slate-900/95',
              'group-hover/row:pointer-events-auto group-hover/row:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100',
              hidden && 'bg-slate-50/95 dark:bg-slate-900/95'
            )}
          >
            <button onClick={handleDuplicate} className="icon-btn size-7 hover:text-emerald-600" title="Duplicate flow">
              <CopyPlus size={14} />
            </button>
            <button onClick={() => toggleFlowVisibility(flow.id)} className="icon-btn size-7" title={hidden ? 'Show flow' : 'Hide flow'}>
              {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
            <button onClick={handleArchive} className="icon-btn size-7 hover:text-amber-600" title="Archive flow">
              <Archive size={14} />
            </button>
            <button onClick={handleDelete} className="icon-btn size-7 hover:text-rose-600" title="Delete flow">
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {!hidden && (
          <div
            className="relative h-full grow"
            data-flow-id={flow.id}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) setSelectedEventId(null);
            }}
            onDoubleClick={handleRowDoubleClick}
          >
            <AnimatePresence>
              {events.map((evt) => (
                <DraggableEvent
                  key={evt.id}
                  evt={evt}
                  maxEndTime={maxEndTime}
                  events={events}
                  showDuration={durationEnabled && rowHeight >= fitRowHeight(textScale, true, false)}
                  showRange={rangeEnabled && rowHeight >= fitRowHeight(textScale, durationEnabled, true)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {!hidden && (
        <div
          data-export-ignore
          title="Drag to resize all rows"
          className="absolute inset-x-0 -bottom-1 z-[8] h-2 cursor-row-resize transition-colors hover:bg-indigo-400/50"
          onPointerDown={(e) => {
            e.preventDefault();
            resizeRef.current = { startY: e.pageY, startHeight: rowHeight, batch: beginHistoryBatch() };
            document.body.style.cursor = 'row-resize';
          }}
        />
      )}
    </div>
  );
};
