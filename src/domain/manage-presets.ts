import type { Preset, ZikrPickerCategory } from './types';

/** Lowercase, strip Arabic harakat/tatweel and unify alef forms, for search. */
export function normalizeSearch(s: string): string {
  return s
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[آأإ]/g, 'ا')
    .toLowerCase()
    .trim();
}

export type ZikrChip = 'all' | ZikrPickerCategory;
export type DeedChip = 'all' | 'night' | 'quran' | 'charity';

export const ZIKR_CHIPS: ZikrChip[] = ['all', 'morningEvening', 'afterSalah', 'beforeSleep', 'anytime'];
export const DEED_CHIPS: DeedChip[] = ['all', 'night', 'quran', 'charity'];

export function matchesQuery(p: Preset, query: string): boolean {
  const q = normalizeSearch(query);
  if (!q) return true;
  return (
    normalizeSearch(p.title).includes(q) ||
    (p.arabic ? normalizeSearch(p.arabic).includes(q) : false)
  );
}

export function filterZikrPresets(all: Preset[], chip: ZikrChip, query: string): Preset[] {
  return all.filter((p) => (chip === 'all' || p.pickerCategory === chip) && matchesQuery(p, query));
}

/** "Charity & others" holds the charity and other groups. */
export function filterDeedPresets(all: Preset[], chip: DeedChip, query: string): Preset[] {
  return all.filter((p) => {
    const inChip =
      chip === 'all' ||
      (chip === 'charity' ? p.group === 'charity' || p.group === 'other' : p.group === chip);
    return inChip && matchesQuery(p, query);
  });
}

/** Presets whose first add should open the schedule sheet. */
export function needsScheduleSheet(presetId: string): boolean {
  return presetId === 'fasting' || presetId === 'tahajjud';
}
