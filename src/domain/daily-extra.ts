import type { DueEntry } from './types';

export type ExtraGroupKey = 'night' | 'quran' | 'charity' | 'azkar';

/** Splits extra entries into the Extra view's cards; empty groups are omitted. Order inside a group is kept. */
export function groupExtras(entries: DueEntry[]): { key: ExtraGroupKey; entries: DueEntry[] }[] {
  const buckets: Record<ExtraGroupKey, DueEntry[]> = { night: [], quran: [], charity: [], azkar: [] };
  for (const e of entries) {
    if (e.item.kind === 'zikr') buckets.azkar.push(e);
    else if (e.item.group === 'night') buckets.night.push(e);
    else if (e.item.group === 'quran') buckets.quran.push(e);
    else buckets.charity.push(e);
  }
  return (Object.keys(buckets) as ExtraGroupKey[])
    .filter((k) => buckets[k].length > 0)
    .map((k) => ({ key: k, entries: buckets[k] }));
}
