import React from 'react';
import { AnimatePresence } from 'motion/react';
import {
  closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '../utils/dndModifiers';
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useTimelineStore } from '../store/timelineStore';
import { useTimelineLayout } from '../hooks/useTimelineLayout';
import { FlowRow } from './FlowRow';
import { EmptyState } from './EmptyState';
import { TimelineAxis } from './Timeline/TimelineAxis';
import { TimelineGrid } from './Timeline/TimelineGrid';
import { TIMELINE_EXPORT_ID } from '../constants/layout';

export const TimelineContainer: React.FC = () => {
  const flows = useTimelineStore((s) => s.flows);
  const events = useTimelineStore((s) => s.events);
  const reorderFlows = useTimelineStore((s) => s.reorderFlows);
  const zoom = useTimelineStore((s) => s.zoom);
  const textScale = useTimelineStore((s) => s.textScale);
  const { maxEndTime, ticks, minorStep } = useTimelineLayout(events);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      const oldIndex = flows.findIndex((f) => f.id === active.id);
      const newIndex = flows.findIndex((f) => f.id === over.id);
      reorderFlows(arrayMove(flows, oldIndex, newIndex));
    }
  };

  const visibleRowsThrough: number[] = [];
  flows.reduce((count, f) => {
    const next = count + (f.hidden ? 0 : 1);
    visibleRowsThrough.push(Math.max(1, next));
    return next;
  }, 0);

  return (
    <section className="card overflow-hidden">
      <div className="overflow-x-auto">
        <div
          id={TIMELINE_EXPORT_ID}
          className="relative flex min-w-[800px] flex-col bg-white dark:bg-slate-900"
          style={{ width: `${Math.max(100, zoom * 100)}%`, '--text-scale': textScale / 100 } as React.CSSProperties}
        >
          <TimelineAxis ticks={ticks} maxEndTime={maxEndTime} />
          {flows.length === 0 ? (
            <EmptyState />
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              modifiers={[restrictToVerticalAxis]}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={flows.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                <div className="relative flex w-full flex-col pb-8">
                  <TimelineGrid maxEndTime={maxEndTime} ticks={ticks} minorStep={minorStep} />
                  <AnimatePresence initial={false}>
                    {flows.map((flow, i) => (
                      <FlowRow
                        key={flow.id}
                        flow={flow}
                        events={events.filter((e) => e.flowId === flow.id)}
                        maxEndTime={maxEndTime}
                        visibleRowsThrough={visibleRowsThrough[i]}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>
    </section>
  );
};
