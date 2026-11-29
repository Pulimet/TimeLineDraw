import { useMemo } from 'react';
import type { TimelineEvent } from '../types/timeline';
import { useTimelineStore } from '../store/timelineStore';

const NICE_STEPS = [10, 20, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000, 300000, 600000];

/** Picks a "nice" major tick step targeting ~10 labels per screen width at the given zoom. */
export function pickTickStep(maxEndTime: number, zoom: number) {
  const target = maxEndTime / (10 * Math.max(1, zoom));
  return NICE_STEPS.find((s) => s >= target) ?? NICE_STEPS[NICE_STEPS.length - 1];
}

export function useTimelineLayout(events: TimelineEvent[]) {
  const customMaxDuration = useTimelineStore((state) => state.maxDuration);
  const zoom = useTimelineStore((state) => state.zoom);

  return useMemo(() => {
    const maxEndTime = Math.max(customMaxDuration, ...events.map((e) => e.endMs));
    const tickStep = pickTickStep(maxEndTime, zoom);
    const ticks = Array.from({ length: Math.floor(maxEndTime / tickStep) + 1 }, (_, i) => i * tickStep);
    return { maxEndTime, ticks, tickStep, minorStep: tickStep / 5 };
  }, [events, customMaxDuration, zoom]);
}
