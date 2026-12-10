import { dayOfWeek } from './dates';
import type { QadaRow } from './qada';

const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Item sub-line data: either "from earlier" (base > 0) or up to 3 recent missed weekdays. */
export function qadaSubline(
  row: Pick<QadaRow, 'base' | 'madeUp' | 'missedDates'>,
): { kind: 'earlier'; done: number; total: number } | { kind: 'missed'; days: string[] } | { kind: 'none' } {
  if (row.base > 0) return { kind: 'earlier', done: row.madeUp, total: row.base };
  if (row.missedDates.length === 0) return { kind: 'none' };
  const days = [...row.missedDates]
    .sort()
    .slice(-3)
    .map((d) => SHORT[dayOfWeek(d)]);
  return { kind: 'missed', days };
}

export function clampBase(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(999, Math.round(n)));
}
