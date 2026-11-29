export const ROW_HEIGHT = { min: 28, max: 160, default: 80 } as const;
export const TEXT_SCALE = { min: 20, max: 200, default: 100 } as const;
export const FLOW_COLUMN_WIDTH = { min: 120, max: 600, default: 220 } as const;
export const HIDDEN_ROW_HEIGHT = 32;
export const DEFAULT_EVENT_DURATION = 1000;
export const SNAP_OPTIONS = [0, 10, 50, 100, 250, 500, 1000] as const;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
export const TIMELINE_EXPORT_ID = 'timeline-export-root';

/** Vertical inset of events inside a row (Tailwind `top-1`/`bottom-1`). */
export const EVENT_INSET_Y = 4;
/** Base event font sizes (px) at 100% text size. */
export const EVENT_TITLE_PX = 12;
export const EVENT_TIMES_PX = 9;
export const EVENT_RANGE_PX = 7;
/** Horizontal padding inside an event (Tailwind `px-2`). */
export const EVENT_PADDING_X = 16;

/** Row height needed to show the title and the enabled time lines at a text scale (percent). */
export const fitRowHeight = (textScale: number, showDuration: boolean, showRange: boolean) =>
  Math.ceil(
    (EVENT_TITLE_PX + (showDuration ? EVENT_TIMES_PX : 0) + (showRange ? EVENT_RANGE_PX : 0)) * 1.25 * (textScale / 100) +
      2 + EVENT_INSET_Y * 2
  );

/** Height needed for the title plus the duration line at a given text scale (percent). */
export const durationBlockHeight = (textScale: number) =>
  (EVENT_TITLE_PX + EVENT_TIMES_PX) * 1.25 * (textScale / 100) + 2;

/** Height needed for the title, duration and from/to lines at a given text scale (percent). */
export const rangeBlockHeight = (textScale: number) =>
  (EVENT_TITLE_PX + EVENT_TIMES_PX + EVENT_RANGE_PX) * 1.25 * (textScale / 100) + 2;

/** Approximate width of monospace text at the event times font size. */
export const timesTextWidth = (text: string, textScale: number, px = EVENT_TIMES_PX) =>
  text.length * px * 0.62 * (textScale / 100) + EVENT_PADDING_X;
