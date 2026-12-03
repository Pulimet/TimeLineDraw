import type { TimelineData } from '../store/timelineStore';
import type { Flow, TimelineEvent } from '../types/timeline';
import { clamp, ROW_HEIGHT, TEXT_SCALE } from '../constants/layout';

const isFlow = (f: unknown): f is Flow =>
  !!f && typeof (f as Flow).id === 'string' && typeof (f as Flow).title === 'string';

const isEvent = (e: unknown): e is TimelineEvent => {
  const ev = e as TimelineEvent;
  return !!ev && typeof ev.id === 'string' && typeof ev.flowId === 'string' &&
    typeof ev.title === 'string' && Number.isFinite(ev.startMs) && Number.isFinite(ev.endMs);
};

/** Validates and normalizes an imported JSON payload; returns null if unusable. */
export function parseImport(raw: unknown): Partial<TimelineData> | null {
  const data = raw as Record<string, unknown>;
  if (!data || !Array.isArray(data.flows) || !Array.isArray(data.events)) return null;
  if (!data.flows.every(isFlow) || !data.events.every(isEvent)) return null;
  const archivedFlows = Array.isArray(data.archivedFlows) ? data.archivedFlows : [];
  const archivedEvents = Array.isArray(data.archivedEvents) ? data.archivedEvents : [];
  if (!archivedFlows.every(isFlow) || !archivedEvents.every(isEvent)) return null;
  const withColor = (e: TimelineEvent) => ({ ...e, color: e.color || '#bfdbfe' });
  const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
  return {
    flows: data.flows,
    events: data.events.map(withColor),
    archivedFlows,
    archivedEvents: archivedEvents.map(withColor),
    maxDuration: clamp(num(data.maxDuration, 10000), 5000, 30000),
    zoom: clamp(num(data.zoom, 1), 0.1, 5),
    rowHeight: clamp(num(data.rowHeight, ROW_HEIGHT.default), ROW_HEIGHT.min, ROW_HEIGHT.max),
    textScale: clamp(num(data.textScale, TEXT_SCALE.default), TEXT_SCALE.min, TEXT_SCALE.max),
    showDuration: data.showDuration !== false,
    showRange: data.showRange !== false,
  };
}

