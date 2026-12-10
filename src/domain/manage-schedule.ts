import type { DateKey, Item, Schedule, Weekday } from './types';

export type SchedMode = 'monThu' | 'white' | 'period' | 'choose' | 'every';
export type SchedKind = 'fasting' | 'tahajjud' | 'generic';

export const WHITE_DAYS = [13, 14, 15];

export function schedKind(item: Pick<Item, 'presetId'>): SchedKind {
  if (item.presetId === 'fasting') return 'fasting';
  if (item.presetId === 'tahajjud') return 'tahajjud';
  return 'generic';
}

export function schedModes(kind: SchedKind): SchedMode[] {
  return kind === 'fasting' ? ['monThu', 'white', 'period', 'choose'] : ['every', 'choose'];
}

const sameDays = (a: number[], b: number[]) =>
  a.length === b.length && [...a].sort().every((d, i) => d === [...b].sort()[i]);

export function detectMode(kind: SchedKind, item: Pick<Item, 'schedule' | 'endDate'>): SchedMode {
  const s = item.schedule;
  if (kind === 'fasting') {
    if (s.type === 'hijriDays' && sameDays(s.days, WHITE_DAYS)) return 'white';
    if (s.type === 'daily') return 'period';
    if (s.type === 'weekdays' && sameDays(s.days, [1, 4])) return 'monThu';
    return 'choose';
  }
  return s.type === 'daily' ? 'every' : 'choose';
}

export interface SchedState {
  mode: SchedMode;
  days: Weekday[];
  startDate: DateKey;
  endDate?: DateKey;
}

export function initialSchedState(kind: SchedKind, item: Item): SchedState {
  return {
    mode: detectMode(kind, item),
    days: item.schedule.type === 'weekdays' ? [...item.schedule.days] : [],
    startDate: item.startDate,
    endDate: item.endDate,
  };
}

export function isSchedValid(s: SchedState): boolean {
  if (s.mode === 'choose') return s.days.length > 0;
  if (s.mode === 'period') return !!s.endDate && s.endDate >= s.startDate;
  return true;
}

/** Fields to pass to `updateItem` for the chosen mode. */
export function buildSchedulePatch(
  kind: SchedKind,
  s: SchedState,
): { schedule: Schedule; startDate: DateKey; endDate: DateKey | undefined } {
  let schedule: Schedule;
  switch (s.mode) {
    case 'monThu':
      schedule = { type: 'weekdays', days: [1, 4] };
      break;
    case 'white':
      schedule = { type: 'hijriDays', days: [...WHITE_DAYS] };
      break;
    case 'choose':
      schedule = { type: 'weekdays', days: s.days };
      break;
    default:
      schedule = { type: 'daily' };
  }
  // Fasting only keeps an end date for "a set period"; other items keep theirs.
  const endDate = kind === 'fasting' && s.mode !== 'period' ? undefined : s.endDate;
  return { schedule, startDate: s.startDate, endDate };
}
