export interface Flow {
  id: string;
  title: string;
  hidden?: boolean;
}

export interface TimelineEvent {
  id: string;
  flowId: string;
  title: string;
  startMs: number;
  endMs: number;
  color: string;
  notes?: string;
}

export type ThemePreference = 'system' | 'light' | 'dark';
