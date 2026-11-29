import { v4 as uuidv4 } from 'uuid';
import type { TimelineData } from '../store/timelineStore';

export function createSampleData(): Pick<TimelineData, 'flows' | 'events' | 'maxDuration'> {
  const [app, api, db, ui] = [uuidv4(), uuidv4(), uuidv4(), uuidv4()];
  const ev = (flowId: string, title: string, startMs: number, endMs: number, color: string, notes?: string) => ({
    id: uuidv4(), flowId, title, startMs, endMs, color, ...(notes ? { notes } : {}),
  });
  return {
    maxDuration: 6000,
    flows: [
      { id: app, title: 'App launch' },
      { id: api, title: 'Network' },
      { id: db, title: 'Database' },
      { id: ui, title: 'UI thread' },
    ],
    events: [
      ev(app, 'Cold start', 0, 600, '#c7d2fe', 'Process creation and runtime init'),
      ev(app, 'Splash', 600, 1400, '#ddd6fe'),
      ev(app, 'Ready', 4200, 4800, '#bbf7d0'),
      ev(api, 'Auth token', 500, 1300, '#bae6fd'),
      ev(api, 'Fetch profile', 1400, 2600, '#a5f3fc'),
      ev(api, 'Fetch feed', 2600, 4000, '#99f6e4', 'Paginated, first 20 items'),
      ev(db, 'Migrate', 200, 900, '#fde68a'),
      ev(db, 'Load cache', 900, 1800, '#fed7aa'),
      ev(ui, 'Layout', 1400, 2000, '#fbcfe8'),
      ev(ui, 'Render feed', 4000, 4600, '#f5d0fe'),
    ],
  };
}
