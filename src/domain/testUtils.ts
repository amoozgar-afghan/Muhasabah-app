// Test helpers (fixtures). Not imported by app code.
import { DEFAULT_SETTINGS, initialPersisted } from '../store/defaults';
import type { DateKey, Item, PersistedState, PrayerName, PrayerStatus } from './types';
import { PRAYERS } from './types';

export function makeItem(p: Partial<Item> & { id: string }): Item {
  return {
    kind: 'zikr',
    title: p.id,
    category: 'extra',
    group: 'other',
    timesPerDay: 1,
    schedule: { type: 'daily' },
    startDate: '2026-01-01',
    active: true,
    allowQada: false,
    order: 0,
    createdAt: 0,
    ...p,
  };
}

export function makeState(items: Item[] = [], patch: Partial<PersistedState> = {}): PersistedState {
  const s = initialPersisted();
  s.settings = { ...DEFAULT_SETTINGS };
  for (const i of items) s.items[i.id] = i;
  return { ...s, ...patch };
}

export function markAll(
  s: PersistedState,
  k: DateKey,
  status: PrayerStatus = 'alone',
  override: Partial<Record<PrayerName, PrayerStatus>> = {},
) {
  s.prayers[k] = {};
  for (const p of PRAYERS) s.prayers[k][p] = override[p] ?? status;
}
