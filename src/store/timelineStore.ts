import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { shallow } from 'zustand/shallow';
import { temporal } from 'zundo';
import { v4 as uuidv4 } from 'uuid';
import type { Flow, ThemePreference, TimelineEvent } from '../types/timeline';
import { hasOverlap } from '../utils/overlap';
import { mergeFlowSets } from '../utils/mergeImport';
import { findFreeSlot } from '../utils/dragMath';
import { clamp, FLOW_COLUMN_WIDTH, ROW_HEIGHT, TEXT_SCALE } from '../constants/layout';

export interface TimelineData {
  flows: Flow[];
  events: TimelineEvent[];
  archivedFlows: Flow[];
  archivedEvents: TimelineEvent[];
  maxDuration: number;
  zoom: number;
  rowHeight: number;
  textScale: number;
  showDuration: boolean;
  showRange: boolean;
}

interface TimelineState extends TimelineData {
  flowColumnWidth: number;
  snapStep: number;
  theme: ThemePreference;
  setFlowColumnWidth: (width: number) => void;
  setRowHeight: (height: number) => void;
  setTextScale: (scale: number) => void;
  setSnapStep: (step: number) => void;
  setShowDuration: (show: boolean) => void;
  setShowRange: (show: boolean) => void;
  /** Sets max time to the latest event end rounded up to a whole second. */
  fitMaxDuration: () => void;
  setTheme: (theme: ThemePreference) => void;
  resetView: () => void;
  addFlow: (title: string) => void;
  duplicateFlow: (id: string) => void;
  removeFlow: (id: string) => void;
  updateFlowTitle: (id: string, title: string) => void;
  toggleFlowVisibility: (id: string) => void;
  setAllFlowsHidden: (hidden: boolean) => void;
  reorderFlows: (flows: Flow[]) => void;
  /** Returns the new event id, or `false` if it would overlap. */
  addEvent: (event: Omit<TimelineEvent, 'id'>) => string | false;
  /** Clones the event into the earliest free slot of its flow. */
  duplicateEvent: (id: string) => string | false;
  updateEvent: (id: string, event: Partial<TimelineEvent>) => boolean;
  removeEvent: (id: string) => void;
  setMaxDuration: (duration: number) => void;
  setZoom: (zoom: number) => void;
  /** Merges imported flows by title (same title overrides); returns counts. */
  importData: (data: Partial<TimelineData>) => { added: number; replaced: number };
  archiveFlow: (id: string) => void;
  unarchiveFlow: (id: string) => void;
  deleteArchivedFlow: (id: string) => void;
  clearAll: () => void;
}

const undoable = (state: TimelineState) => ({
  flows: state.flows,
  events: state.events,
  archivedFlows: state.archivedFlows,
  archivedEvents: state.archivedEvents,
  maxDuration: state.maxDuration,
  zoom: state.zoom,
  flowColumnWidth: state.flowColumnWidth,
  rowHeight: state.rowHeight,
  textScale: state.textScale,
  showDuration: state.showDuration,
  showRange: state.showRange,
});

export const useTimelineStore = create<TimelineState>()(
  temporal(
    persist(
      (set, get) => ({
        flows: [],
        events: [],
        archivedFlows: [],
        archivedEvents: [],
        maxDuration: 10000,
        zoom: 1,
        flowColumnWidth: FLOW_COLUMN_WIDTH.default,
        rowHeight: ROW_HEIGHT.default,
        textScale: TEXT_SCALE.default,
        snapStep: 0,
        showDuration: true,
        showRange: true,
        theme: 'system',

        setFlowColumnWidth: (w) =>
          set({ flowColumnWidth: clamp(w, FLOW_COLUMN_WIDTH.min, FLOW_COLUMN_WIDTH.max) }),
        setRowHeight: (h) => set({ rowHeight: clamp(Math.round(h), ROW_HEIGHT.min, ROW_HEIGHT.max) }),
        setTextScale: (s) => set({ textScale: clamp(Math.round(s), TEXT_SCALE.min, TEXT_SCALE.max) }),
        setSnapStep: (snapStep) => set({ snapStep: Math.max(0, snapStep) }),
        setShowDuration: (showDuration) => set({ showDuration }),
        setShowRange: (showRange) => set({ showRange }),
        fitMaxDuration: () =>
          set((state) => {
            const end = Math.max(0, ...state.events.map((e) => e.endMs));
            return { maxDuration: clamp(Math.ceil(end / 1000) * 1000, 5000, 30000) };
          }),
        setTheme: (theme) => set({ theme }),
        resetView: () => set({ zoom: 1, rowHeight: ROW_HEIGHT.default, textScale: TEXT_SCALE.default }),
        setMaxDuration: (maxDuration) => set({ maxDuration }),
        setZoom: (zoom) => set({ zoom }),
        importData: (data) => {
          const state = get();
          const active = mergeFlowSets(
            { flows: state.flows, events: state.events },
            { flows: data.flows ?? [], events: data.events ?? [] }
          );
          const archived = mergeFlowSets(
            { flows: state.archivedFlows, events: state.archivedEvents },
            { flows: data.archivedFlows ?? [], events: data.archivedEvents ?? [] }
          );
          set({
            flows: active.flows,
            events: active.events,
            archivedFlows: archived.flows,
            archivedEvents: archived.events,
          });
          return {
            added: active.added + archived.added,
            replaced: active.replaced + archived.replaced,
          };
        },
        clearAll: () => set({ flows: [], events: [], archivedFlows: [], archivedEvents: [] }),

        archiveFlow: (id) =>
          set((state) => {
            const flow = state.flows.find((f) => f.id === id);
            if (!flow) return state;
            return {
              flows: state.flows.filter((f) => f.id !== id),
              events: state.events.filter((e) => e.flowId !== id),
              archivedFlows: [...state.archivedFlows, flow],
              archivedEvents: [...state.archivedEvents, ...state.events.filter((e) => e.flowId === id)],
            };
          }),

        unarchiveFlow: (id) =>
          set((state) => {
            const flow = state.archivedFlows.find((f) => f.id === id);
            if (!flow) return state;
            return {
              archivedFlows: state.archivedFlows.filter((f) => f.id !== id),
              archivedEvents: state.archivedEvents.filter((e) => e.flowId !== id),
              flows: [...state.flows, flow],
              events: [...state.events, ...state.archivedEvents.filter((e) => e.flowId === id)],
            };
          }),

        deleteArchivedFlow: (id) =>
          set((state) => ({
            archivedFlows: state.archivedFlows.filter((f) => f.id !== id),
            archivedEvents: state.archivedEvents.filter((e) => e.flowId !== id),
          })),

        addFlow: (title) =>
          set((state) => ({ flows: [...state.flows, { id: uuidv4(), title }] })),

        duplicateFlow: (id) =>
          set((state) => {
            const index = state.flows.findIndex((f) => f.id === id);
            if (index === -1) return state;
            const copy: Flow = { ...state.flows[index], id: uuidv4() };
            const copiedEvents = state.events
              .filter((e) => e.flowId === id)
              .map((e) => ({ ...e, id: uuidv4(), flowId: copy.id }));
            const flows = [...state.flows];
            flows.splice(index + 1, 0, copy);
            return { flows, events: [...state.events, ...copiedEvents] };
          }),

        removeFlow: (id) =>
          set((state) => ({
            flows: state.flows.filter((f) => f.id !== id),
            events: state.events.filter((e) => e.flowId !== id),
          })),

        updateFlowTitle: (id, title) =>
          set((state) => ({
            flows: state.flows.map((f) => (f.id === id ? { ...f, title } : f)),
          })),

        toggleFlowVisibility: (id) =>
          set((state) => ({
            flows: state.flows.map((f) => (f.id === id ? { ...f, hidden: !f.hidden } : f)),
          })),

        setAllFlowsHidden: (hidden) =>
          set((state) => ({ flows: state.flows.map((f) => ({ ...f, hidden })) })),

        reorderFlows: (flows) => set({ flows }),

        addEvent: (event) => {
          if (hasOverlap(get().events, event.flowId, event.startMs, event.endMs)) return false;
          const id = uuidv4();
          set((state) => ({ events: [...state.events, { ...event, id }] }));
          return id;
        },

        duplicateEvent: (id) => {
          const evt = get().events.find((e) => e.id === id);
          if (!evt) return false;
          const duration = evt.endMs - evt.startMs;
          const flowEvents = get().events.filter((e) => e.flowId === evt.flowId);
          const startMs = findFreeSlot(flowEvents, duration);
          const { id: _omit, ...rest } = evt;
          void _omit;
          return get().addEvent({ ...rest, startMs, endMs: startMs + duration });
        },

        updateEvent: (id, updatedFields) => {
          const current = get().events.find((e) => e.id === id);
          if (!current) return false;
          const merged = { ...current, ...updatedFields };
          if (merged.endMs <= merged.startMs) return false;
          if (hasOverlap(get().events, merged.flowId, merged.startMs, merged.endMs, id)) return false;
          set((state) => ({ events: state.events.map((e) => (e.id === id ? merged : e)) }));
          return true;
        },

        removeEvent: (id) =>
          set((state) => ({ events: state.events.filter((e) => e.id !== id) })),
      }),
      { name: 'timeline-storage' }
    ),
    {
      partialize: undoable,
      equality: (a, b) => shallow(a, b),
    }
  )
);

/**
 * Groups a burst of updates (slider or handle drags) into a single undo step:
 * the first update is recorded, then history is paused until `end()`.
 */
export const beginHistoryBatch = () => {
  const temporalStore = useTimelineStore.temporal.getState();
  let recorded = false;
  return {
    run(update: () => void) {
      update();
      if (!recorded) {
        recorded = true;
        temporalStore.pause();
      }
    },
    end() {
      temporalStore.resume();
    },
  };
};
