import { addDays, rangeKeys, weekRange } from './dates';
import { dayOverrideOf, scheduledOn } from './schedule';
import type { DateKey, DayOverride, Item, ItemId, PersistedState } from './types';

/** Whether the item is on the list for that day (My List day view). */
export function isOnDay(state: PersistedState, item: Item, k: DateKey, today: DateKey): boolean {
  if (!item.active || item.deletedAt) return false;
  const ov = dayOverrideOf(state, item.id, k);
  if (ov) return ov === 'add';
  return scheduledOn(state, item, k, today);
}

/** On for every day, none, or some of the days (the "This week" view). */
export function onDaysState(
  state: PersistedState,
  item: Item,
  days: DateKey[],
  today: DateKey,
): 'all' | 'none' | 'some' {
  const n = days.filter((d) => isOnDay(state, item, d, today)).length;
  if (n === 0) return 'none';
  return n === days.length ? 'all' : 'some';
}

const without = (ids: ItemId[] | undefined, id: ItemId) => (ids ?? []).filter((x) => x !== id);

/**
 * New `dayOverrides` after putting an item on (or taking it off) the list for the given days.
 * A day that ends up matching the item's own schedule keeps no override for it. Days before the
 * editable window (today − 6) are left alone.
 */
export function withItemOnDays(
  state: PersistedState,
  item: Item,
  days: DateKey[],
  on: boolean,
  today: DateKey,
): Record<DateKey, DayOverride> {
  const out: Record<DateKey, DayOverride> = { ...state.dayOverrides };
  const oldest = addDays(today, -6);
  const base = { ...item, active: true };
  for (const d of days) {
    if (d < oldest) continue;
    const scheduled = scheduledOn(state, base, d, today);
    const cur = out[d] ?? {};
    let add = without(cur.add, item.id);
    let remove = without(cur.remove, item.id);
    if (on && !scheduled) add = [...add, item.id];
    if (!on && scheduled) remove = [...remove, item.id];
    const next: DayOverride = {};
    if (add.length) next.add = add;
    if (remove.length) next.remove = remove;
    if (next.add || next.remove) out[d] = next;
    else delete out[d];
  }
  return out;
}

/** New `dayOverrides` with every override on the given days cleared (back to the every-day list). */
export function withDaysReset(
  overrides: Record<DateKey, DayOverride>,
  days: DateKey[],
): Record<DateKey, DayOverride> {
  const out = { ...overrides };
  for (const d of days) delete out[d];
  return out;
}

/** Whether any of these days has its own selection. */
export function hasOverrides(overrides: Record<DateKey, DayOverride>, days: DateKey[]): boolean {
  return days.some((d) => !!overrides[d]);
}

/** The days My List lets you pick: the last 7 days and the rest of this week, in order. */
export function myListDays(today: DateKey, weekStartsOn: 0 | 1 | 6): DateKey[] {
  const week = weekRange(today, weekStartsOn);
  const from = addDays(today, -6) < week.from ? addDays(today, -6) : week.from;
  return rangeKeys(from, week.to);
}

/** This week's days that can still be edited (from today − 6). */
export function editableWeekDays(today: DateKey, weekStartsOn: 0 | 1 | 6): DateKey[] {
  const week = weekRange(today, weekStartsOn);
  const oldest = addDays(today, -6);
  return rangeKeys(week.from < oldest ? oldest : week.from, week.to);
}
