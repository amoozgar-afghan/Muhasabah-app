import type { Category, DateKey, DeedGroup, Item, ItemKind, Schedule, Weekday } from './types';

export type ScheduleMode = 'daily' | 'weekdays' | 'weeklyAny' | 'monthlyAny' | 'once' | 'hijriDays';

export interface FormState {
  title: string;
  arabic: string;
  note: string;
  category: Category;
  group: DeedGroup;
  timesPerDay: number;
  /** Optional repeat count label (0 = none). */
  reps: number;
  mode: ScheduleMode;
  days: Weekday[];
  onceDate: DateKey;
  hijriDays: number[];
  startDate: DateKey;
  endDate?: DateKey;
  allowQada: boolean;
}

export type FormErrors = Partial<Record<'title' | 'days' | 'onceDate' | 'endDate', true>>;

export const TITLE_MAX = 60;
export const TIMES_MAX = 10;

export function initialFormState(kind: ItemKind, today: DateKey, initial?: Item): FormState {
  if (!initial) {
    return {
      title: '',
      arabic: '',
      note: '',
      category: 'extra',
      group: 'other',
      timesPerDay: 1,
      reps: 0,
      mode: 'daily',
      days: [],
      onceDate: today,
      hijriDays: [],
      startDate: today,
      endDate: undefined,
      allowQada: false,
    };
  }
  const s = initial.schedule;
  return {
    title: initial.title,
    arabic: initial.arabic ?? '',
    note: initial.note ?? '',
    category: initial.category,
    group: initial.group,
    timesPerDay: kind === 'deed' ? 1 : initial.timesPerDay,
    reps: initial.reps ?? 0,
    mode: s.type,
    days: s.type === 'weekdays' ? [...s.days] : [],
    onceDate: s.type === 'once' ? s.date : today,
    hijriDays: s.type === 'hijriDays' ? [...s.days] : [],
    startDate: initial.startDate,
    endDate: initial.endDate,
    allowQada: initial.allowQada,
  };
}

export function toggleDay(days: Weekday[], d: Weekday): Weekday[] {
  const next = days.includes(d) ? days.filter((x) => x !== d) : [...days, d];
  return next.sort((a, b) => a - b) as Weekday[];
}

export const REPS_MAX = 1000;

export function clampReps(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(REPS_MAX, Math.round(n)));
}

export function clampTimes(n: number): number {
  return Math.max(1, Math.min(TIMES_MAX, Math.round(n)));
}

export function scheduleOf(f: FormState): Schedule {
  switch (f.mode) {
    case 'daily':
      return { type: 'daily' };
    case 'weekdays':
      return { type: 'weekdays', days: f.days };
    case 'weeklyAny':
      return { type: 'weeklyAny' };
    case 'monthlyAny':
      return { type: 'monthlyAny' };
    case 'once':
      return { type: 'once', date: f.onceDate };
    case 'hijriDays':
      return { type: 'hijriDays', days: f.hijriDays };
  }
}

/** `initial` lets an unchanged past "once" date stay valid when editing. */
export function validateForm(f: FormState, today: DateKey, initial?: Item): FormErrors {
  const e: FormErrors = {};
  const title = f.title.trim();
  if (title.length < 1 || title.length > TITLE_MAX) e.title = true;
  if (f.mode === 'weekdays' && f.days.length === 0) e.days = true;
  if (f.mode === 'once') {
    const unchanged = initial?.schedule.type === 'once' && initial.schedule.date === f.onceDate;
    if (f.onceDate < today && !unchanged) e.onceDate = true;
  }
  if (f.endDate && f.endDate < f.startDate) e.endDate = true;
  return e;
}

export function isValid(f: FormState, today: DateKey, initial?: Item): boolean {
  return Object.keys(validateForm(f, today, initial)).length === 0;
}

export function toFormValues(kind: ItemKind, f: FormState) {
  const arabic = f.arabic.trim();
  const note = f.note.trim();
  return {
    title: f.title.trim(),
    arabic: arabic || undefined,
    note: note || undefined,
    category: f.category,
    group: f.group,
    timesPerDay: kind === 'deed' ? 1 : clampTimes(f.timesPerDay),
    reps: kind === 'zikr' && clampReps(f.reps) > 1 ? clampReps(f.reps) : undefined,
    schedule: scheduleOf(f),
    startDate: f.startDate,
    endDate: kind === 'deed' || f.endDate ? f.endDate : undefined,
    allowQada: kind === 'deed' ? f.allowQada : false,
  };
}
