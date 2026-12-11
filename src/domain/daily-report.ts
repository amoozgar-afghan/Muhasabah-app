import { calFormatMonth, calFormatRange, calMonthRange, type CalOpts } from './calendar';
import { addDays, diffDays, weekRange } from './dates';
import type { DateKey } from './types';

export type ReportMode = 'week' | 'month' | 'custom';
export const MAX_RANGE_DAYS = 366;

export interface RangeInput {
  mode: ReportMode;
  anchor: DateKey;
  from?: DateKey;
  to?: DateKey;
}

/** The inclusive range the Report shows (the end may be after today; buildReport clamps). */
const GREGORIAN: CalOpts = { calendar: 'gregorian', hijriOffset: 0 };

/** Months follow the chosen calendar (a Hijri month runs 1 Rajab – 29/30 Rajab, and so on). */
export function resolveRange(
  r: RangeInput,
  today: DateKey,
  weekStartsOn: 0 | 1 | 6,
  cal: CalOpts = GREGORIAN,
): { from: DateKey; to: DateKey } {
  if (r.mode === 'custom' && r.from && r.to) return { from: r.from, to: r.to };
  if (r.mode === 'month') return calMonthRange(r.anchor, cal);
  return weekRange(r.mode === 'custom' ? today : r.anchor, weekStartsOn);
}

/** New anchor after pressing the previous (-1) / next (+1) arrow. */
export function shiftAnchor(mode: 'week' | 'month', range: { from: DateKey; to: DateKey }, dir: -1 | 1): DateKey {
  if (mode === 'week') return addDays(range.from, 7 * dir);
  return dir === 1 ? addDays(range.to, 1) : addDays(range.from, -1);
}

/** Next arrow is disabled once the range contains (or passes) today. */
export function canGoNext(range: { to: DateKey }, today: DateKey): boolean {
  return range.to < today;
}

/**
 * Previous arrow: allowed while the range still reaches the journey start (so the step that lands
 * fully before the start is allowed once, and shows "before you started"). No start = no limit.
 */
export function canGoPrev(range: { from: DateKey; to: DateKey }, startDate: DateKey | undefined): boolean {
  if (!startDate) return true;
  return range.to >= startDate;
}

export function rangeLabel(mode: ReportMode, range: { from: DateKey; to: DateKey }, cal: CalOpts = GREGORIAN): string {
  return mode === 'month' ? calFormatMonth(range.from, cal) : calFormatRange(range.from, range.to, cal);
}

/** Custom range rules: from <= to <= today, at most 366 days. */
export function isValidCustom(from: DateKey, to: DateKey, today: DateKey): boolean {
  return from <= to && to <= today && diffDays(to, from) + 1 <= MAX_RANGE_DAYS;
}
