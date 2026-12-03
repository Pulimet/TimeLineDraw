import { v4 as uuidv4 } from 'uuid';
import type { Flow, TimelineEvent } from '../types/timeline';

export interface FlowSet {
  flows: Flow[];
  events: TimelineEvent[];
}

export interface MergeResult extends FlowSet {
  added: number;
  replaced: number;
}

const key = (title: string) => title.trim().toLowerCase();

/**
 * Merges incoming flows into existing ones. A flow whose title matches an existing
 * flow replaces it (keeping its position and id); others are appended.
 */
export function mergeFlowSets(existing: FlowSet, incoming: FlowSet): MergeResult {
  const flows = [...existing.flows];
  let events = [...existing.events];
  const usedFlowIds = new Set(flows.map((f) => f.id));
  const usedEventIds = new Set(events.map((e) => e.id));

  // Later duplicates inside the file win.
  const unique = new Map<string, Flow>();
  for (const f of incoming.flows) unique.set(key(f.title), f);

  const idMap = new Map<string, string>();
  let added = 0;
  let replaced = 0;
  for (const flow of unique.values()) {
    const index = flows.findIndex((f) => key(f.title) === key(flow.title));
    if (index !== -1) {
      const id = flows[index].id;
      events = events.filter((e) => e.flowId !== id);
      flows[index] = { ...flow, id };
      idMap.set(flow.id, id);
      replaced++;
    } else {
      const id = usedFlowIds.has(flow.id) ? uuidv4() : flow.id;
      usedFlowIds.add(id);
      flows.push({ ...flow, id });
      idMap.set(flow.id, id);
      added++;
    }
  }

  for (const e of incoming.events) {
    const flowId = idMap.get(e.flowId);
    if (!flowId) continue;
    const id = usedEventIds.has(e.id) ? uuidv4() : e.id;
    usedEventIds.add(id);
    events.push({ ...e, id, flowId });
  }

  return { flows, events, added, replaced };
}
