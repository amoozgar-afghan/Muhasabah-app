import type { Item, ItemId, ItemKind, Preset, ZikrPickerCategory } from './types';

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

/**
 * The person's own (custom) azkar or deeds, kept for re-use in the Add picker: one entry per title,
 * newest first. `added` = it is on the list now; otherwise `item` is the newest removed copy, which
 * "+" puts back.
 */
export function customLibrary(items: Record<ItemId, Item>, kind: ItemKind): { item: Item; added: boolean }[] {
  const byTitle = new Map<string, { item: Item; added: boolean }>();
  const sorted = Object.values(items)
    .filter((i) => i.kind === kind && !i.presetId)
    .sort((a, b) => b.createdAt - a.createdAt);
  for (const i of sorted) {
    const key = normalizeSearch(i.title);
    const cur = byTitle.get(key);
    if (!cur) byTitle.set(key, { item: i, added: !i.deletedAt });
    else if (!cur.added && !i.deletedAt) byTitle.set(key, { item: i, added: true });
  }
  return Array.from(byTitle.values());
}

export function matchesCustom(i: Item, query: string): boolean {
  const q = normalizeSearch(query);
  if (!q) return true;
  return normalizeSearch(i.title).includes(q) || (i.arabic ? normalizeSearch(i.arabic).includes(q) : false);
}
