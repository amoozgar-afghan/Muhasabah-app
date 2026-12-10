import {
  addDays as fnsAddDays,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  format,
  getDay,
  parse,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import type { DateKey, Weekday } from './types';

export function toKey(d: Date): DateKey {
  return format(d, 'yyyy-MM-dd');
}
export function fromKey(k: DateKey): Date {
  return parse(k, 'yyyy-MM-dd', new Date(2000, 0, 1));
}
export function todayKey(now: Date = new Date()): DateKey {
  return toKey(now);
}
export function addDays(k: DateKey, n: number): DateKey {
  return toKey(fnsAddDays(fromKey(k), n));
}
export function diffDays(a: DateKey, b: DateKey): number {
  return differenceInCalendarDays(fromKey(a), fromKey(b));
}
export function dayOfWeek(k: DateKey): Weekday {
  return getDay(fromKey(k)) as Weekday;
}
export function rangeKeys(from: DateKey, to: DateKey): DateKey[] {
  if (from > to) return [];
  const n = diffDays(to, from);
  const out: DateKey[] = [];
  for (let i = 0; i <= n; i++) out.push(addDays(from, i));
  return out;
}
export function weekRange(k: DateKey, weekStartsOn: 0 | 1 | 6): { from: DateKey; to: DateKey } {
  const d = fromKey(k);
  return {
    from: toKey(startOfWeek(d, { weekStartsOn })),
    to: toKey(endOfWeek(d, { weekStartsOn })),
  };
}
export function monthRange(k: DateKey): { from: DateKey; to: DateKey } {
  const d = fromKey(k);
  return { from: toKey(startOfMonth(d)), to: toKey(endOfMonth(d)) };
}
export function last7(today: DateKey): DateKey[] {
  return rangeKeys(addDays(today, -6), today);
}
export function isEditable(k: DateKey, today: DateKey): boolean {
  return k >= addDays(today, -6) && k <= today;
}
export function formatDay(k: DateKey): string {
  return format(fromKey(k), 'EEEE, d MMMM');
}
export function formatShort(k: DateKey): string {
  return format(fromKey(k), 'EEE d MMM');
}
export function formatRange(from: DateKey, to: DateKey): string {
  const a = fromKey(from);
  const b = fromKey(to);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${format(a, 'EEE d')} – ${format(b, 'EEE d MMM')}`;
  }
  return `${format(a, 'EEE d MMM')} – ${format(b, 'EEE d MMM')}`;
}
export function formatMonth(k: DateKey): string {
  return format(fromKey(k), 'MMMM yyyy');
}
