export type TimeUnit = 'ms' | 's';

/** Formats milliseconds; pass `unit` to force a consistent unit (e.g. across axis ticks). */
export const formatMs = (ms: number, unit?: TimeUnit) => {
  const rounded = Math.round(ms);
  const useSeconds = unit ? unit === 's' : Math.abs(rounded) >= 10000;
  if (useSeconds) return `${Number((rounded / 1000).toFixed(2))}s`;
  return `${rounded}ms`;
};
