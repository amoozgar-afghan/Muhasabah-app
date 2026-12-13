import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addDays, fromKey, isEditable, todayKey } from '../domain/dates';
import { withDaysReset, withItemOnDays } from '../domain/day-items';
import { newId } from '../domain/ids';
import { canAddEarlierDay, canRemoveEarliestDay, earlierStart, inferStartDate, laterStart } from '../domain/journey';
import { presetById, presetToItem } from '../domain/presets';
import { itemOwed, prayerOwed } from '../domain/qada';
import { statusOn } from '../domain/schedule';
import { PRAYERS } from '../domain/types';
import type {
  DateKey,
  Item,
  ItemId,
  ItemKind,
  PersistedState,
  PrayerName,
  PrayerStatus,
  QadaState,
  QadaTarget,
  Settings,
} from '../domain/types';
import { buildDemoState } from './demoSeed';
import { DEFAULT_SETTINGS, initialPersisted } from './defaults';
import { migrate, SCHEMA_VERSION } from './migrations';

export { DEFAULT_SETTINGS, initialPersisted };

export interface AppState extends PersistedState {
  hasHydrated: boolean;
  lastSavedAt: number | null;
  /** Coach-mark guide step being shown (0-based), or null. Not persisted. */
  guideStep: number | null;
  startGuide(): void;
  setGuideStep(step: number): void;
  /** Close the guide (finished, skipped or declined); it is not offered again. */
  endGuide(): void;
  markInboxRead(at?: number): void;
  /** Move the journey start back one day (at most 6 days before today); returns the new start. */
  addEarlierDay(): DateKey | null;
  /** Take the first (added) day off again: the start moves forward one day. Returns the new start. */
  removeEarliestDay(): DateKey | null;
  /** Welcome "Begin": start the journey today and offer the guide; the preset setup comes after it. */
  beginJourney(): void;
  completeOnboarding(input: {
    name?: string;
    presetIds: string[];
    reminderTime: { hour: number; minute: number };
  }): void;
  setPrayer(date: DateKey, prayer: PrayerName, status: PrayerStatus | null): void;
  tapItem(date: DateKey, id: ItemId): void;
  setItemCount(date: DateKey, id: ItemId, n: number): void;
  togglePlan(date: DateKey, id: ItemId): void;
  /** My List day view: put an item on (or take it off) the list for these days only. */
  setItemOnDays(id: ItemId, dates: DateKey[], on: boolean): void;
  /** Clear the per-day selection of these days (back to the every-day list). */
  resetDays(dates: DateKey[]): void;
  addItem(input: Omit<Item, 'id' | 'order' | 'createdAt'>): ItemId;
  addPreset(presetId: string): ItemId | null;
  updateItem(id: ItemId, patch: Partial<Omit<Item, 'id' | 'kind' | 'createdAt'>>): void;
  setItemActive(id: ItemId, active: boolean): void;
  deleteItem(id: ItemId): void;
  /** Put a removed item back on the list (its old marks come back with it). */
  restoreItem(id: ItemId): void;
  /** Extra (not in 08 §3): set `order` of the given items to their index in `ids`. */
  reorderItems(kind: ItemKind, ids: ItemId[]): void;
  qadaMadeUp(target: QadaTarget): void;
  qadaUndo(target: QadaTarget): void;
  qadaAddBase(target: QadaTarget, n: number): void;
  /** Edit the number of older (pre-app) missed entries; 0 removes them. */
  qadaSetBase(target: QadaTarget, n: number): void;
  /** Start Qada fresh: older entries, make-ups and misses before today are cleared. */
  resetQada(): void;
  updateSettings(patch: Partial<Settings>): void;
  /** Save the nightly reflection for a day (empty text removes it). */
  setReflection(date: DateKey, text: string): void;
  exportData(): string;
  /** Replace everything with a parsed backup (see `parseBackup`). Settings come from the backup. */
  importData(data: PersistedState): void;
  resetAll(): void;
  loadDemoData(): void;
  /** "Explore with sample data": keep the person's own data aside and show 4 weeks of sample data. */
  loadSampleData(): void;
  /** Throw the sample data away and bring the person's own data back. */
  removeSampleData(): void;
  dismissWebNotice(): void;
}

const isPrayer = (t: string): t is PrayerName => (PRAYERS as readonly string[]).includes(t);

function persistedOf(s: PersistedState): PersistedState {
  return {
    schemaVersion: s.schemaVersion,
    onboarded: s.onboarded,
    profile: s.profile,
    items: s.items,
    prayers: s.prayers,
    itemLogs: s.itemLogs,
    plans: s.plans,
    dayOverrides: s.dayOverrides,
    qada: s.qada,
    settings: s.settings,
    guide: s.guide,
    inboxReadAt: s.inboxReadAt,
    onboardedAt: s.onboardedAt,
    startDate: s.startDate,
    setupPending: s.setupPending,
    reflections: s.reflections,
    sampleBackup: s.sampleBackup,
    webNoticeDismissed: s.webNoticeDismissed,
  };
}

/** The person's own data, without the sample-data snapshot. */
function ownDataOf(s: PersistedState): Omit<PersistedState, 'sampleBackup'> {
  const { sampleBackup: _drop, ...rest } = persistedOf(s);
  return rest;
}

function nextOrder(items: Record<ItemId, Item>): number {
  let max = -1;
  for (const i of Object.values(items)) if (i.order > max) max = i.order;
  return max + 1;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      /** Apply a patch and stamp lastSavedAt. */
      const save = (patch: Partial<AppState>) => set({ ...patch, lastSavedAt: Date.now() });

      return {
        ...initialPersisted(),
        hasHydrated: false,
        lastSavedAt: null,
        guideStep: null,

        startGuide: () => set({ guideStep: 0 }),
        setGuideStep: (step) => set({ guideStep: step }),
        endGuide: () => {
          set({ guideStep: null });
          if (get().guide !== 'done') save({ guide: 'done' });
        },
        markInboxRead: (at = Date.now()) => {
          if (at > get().inboxReadAt) save({ inboxReadAt: at });
        },

        addEarlierDay: () => {
          const today = todayKey();
          const s = get();
          if (!canAddEarlierDay(s, today)) return null;
          const startDate = earlierStart(s, today);
          save({ startDate });
          return startDate;
        },

        removeEarliestDay: () => {
          const today = todayKey();
          const s = get();
          if (!canRemoveEarliestDay(s, today)) return null;
          const startDate = laterStart(s, today);
          save({ startDate });
          return startDate;
        },

        beginJourney: () => {
          const now = Date.now();
          save({
            onboarded: true,
            setupPending: true,
            guide: 'pending',
            onboardedAt: now,
            inboxReadAt: now,
            startDate: todayKey(),
          });
        },

        completeOnboarding: ({ name, presetIds, reminderTime }) => {
          const now = Date.now();
          const today = todayKey();
          const items = { ...get().items };
          let order = nextOrder(items);
          for (const pid of Array.from(new Set(presetIds))) {
            const p = presetById(pid);
            if (!p) continue;
            if (Object.values(items).some((i) => i.presetId === pid && !i.deletedAt)) continue;
            const id = newId();
            items[id] = presetToItem(p, today, order++, id, now);
          }
          const trimmed = name?.trim();
          if (get().setupPending) {
            // Journey already began (Welcome → guide → this setup): keep start, guide and inbox as they are.
            save({
              items,
              profile: { name: trimmed ? trimmed : undefined },
              settings: { ...get().settings, reminderTime },
              setupPending: false,
            });
            return;
          }
          save({
            items,
            profile: { name: trimmed ? trimmed : undefined },
            settings: { ...get().settings, reminderTime },
            onboarded: true,
            guide: 'pending',
            onboardedAt: now,
            inboxReadAt: now,
            startDate: today,
          });
        },

        setPrayer: (date, prayer, status) => {
          if (!isEditable(date, todayKey())) return;
          const prayers = { ...get().prayers };
          const day = { ...(prayers[date] ?? {}) };
          if (status === null) delete day[prayer];
          else day[prayer] = status;
          if (Object.keys(day).length === 0) delete prayers[date];
          else prayers[date] = day;
          save({ prayers });
        },

        tapItem: (date, id) => {
          const s = get();
          const item = s.items[id];
          if (!item || item.deletedAt || !isEditable(date, todayKey())) return;
          const status = statusOn(s, item, date, false, todayKey());
          if (!status) return;
          if (status.kind === 'flexible' && status.doneElsewhere) return;
          const n = s.itemLogs[date]?.[id] ?? 0;
          const next = n >= item.timesPerDay ? 0 : n + 1;
          writeCount(date, id, next);
        },

        setItemCount: (date, id, n) => {
          const item = get().items[id];
          if (!item || item.deletedAt || !isEditable(date, todayKey())) return;
          const clamped = Math.max(0, Math.min(item.timesPerDay, Math.round(n)));
          writeCount(date, id, clamped);
        },

        togglePlan: (date, id) => {
          const today = todayKey();
          if (date < addDays(today, -5) || date > addDays(today, 1)) return;
          const item = get().items[id];
          if (!item || item.deletedAt || item.category !== 'extra') return;
          const plans = { ...get().plans };
          const cur = plans[date] ?? [];
          const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
          if (next.length === 0) delete plans[date];
          else plans[date] = next;
          save({ plans });
        },

        setItemOnDays: (id, dates, on) => {
          const s = get();
          const item = s.items[id];
          if (!item || item.deletedAt) return;
          save({ dayOverrides: withItemOnDays(s, item, dates, on, todayKey()) });
        },

        resetDays: (dates) => save({ dayOverrides: withDaysReset(get().dayOverrides, dates) }),

        addItem: (input) => {
          const id = newId();
          const items = get().items;
          const item: Item = {
            ...input,
            id,
            order: nextOrder(items),
            createdAt: Date.now(),
            qadaSince: input.allowQada ? (input.qadaSince ?? input.startDate) : input.qadaSince,
          };
          save({ items: { ...items, [id]: item } });
          return id;
        },

        addPreset: (presetId) => {
          const p = presetById(presetId);
          if (!p) return null;
          const items = get().items;
          if (Object.values(items).some((i) => i.presetId === presetId && !i.deletedAt)) return null;
          const id = newId();
          const item = presetToItem(p, todayKey(), nextOrder(items), id, Date.now());
          save({ items: { ...items, [id]: item } });
          return id;
        },

        updateItem: (id, patch) => {
          const cur = get().items[id];
          if (!cur) return;
          const next: Item = { ...cur, ...patch };
          if (patch.allowQada === true && !cur.allowQada) next.qadaSince = todayKey();
          save({ items: { ...get().items, [id]: next } });
        },

        setItemActive: (id, active) => {
          const cur = get().items[id];
          if (!cur) return;
          save({ items: { ...get().items, [id]: { ...cur, active } } });
        },

        deleteItem: (id) => {
          const cur = get().items[id];
          if (!cur || cur.deletedAt) return;
          save({ items: { ...get().items, [id]: { ...cur, deletedAt: Date.now() } } });
        },

        restoreItem: (id) => {
          const cur = get().items[id];
          if (!cur || !cur.deletedAt) return;
          const next: Item = { ...cur, active: true };
          delete next.deletedAt;
          save({ items: { ...get().items, [id]: next } });
        },

        reorderItems: (kind, ids) => {
          const items = { ...get().items };
          ids.forEach((id, index) => {
            const cur = items[id];
            if (cur && cur.kind === kind) items[id] = { ...cur, order: index };
          });
          save({ items });
        },

        qadaMadeUp: (target) => {
          const s = get();
          const today = todayKey();
          const owed = isPrayer(target) ? prayerOwed(s, target) : itemOwed(s, target, today);
          if (owed <= 0) return;
          const qada = bumpMadeUp(s.qada, target, 1);
          qada.log = [...qada.log, { id: newId(), at: Date.now(), date: today, target, delta: 1 }];
          save({ qada });
        },

        qadaUndo: (target) => {
          const s = get();
          let idx = -1;
          for (let i = s.qada.log.length - 1; i >= 0; i--) {
            if (s.qada.log[i].target === target) {
              idx = i;
              break;
            }
          }
          if (idx < 0) return;
          const qada = bumpMadeUp(s.qada, target, -1);
          qada.log = s.qada.log.filter((_, i) => i !== idx);
          save({ qada });
        },

        qadaAddBase: (target, n) => {
          const q = get().qada;
          const qada: QadaState = {
            ...q,
            prayerBase: { ...q.prayerBase },
            itemBase: { ...q.itemBase },
          };
          if (isPrayer(target)) qada.prayerBase[target] = Math.max(0, qada.prayerBase[target] + n);
          else qada.itemBase[target] = Math.max(0, (qada.itemBase[target] ?? 0) + n);
          save({ qada });
        },

        qadaSetBase: (target, n) => {
          const q = get().qada;
          const v = Math.max(0, Math.round(n));
          const qada: QadaState = { ...q, prayerBase: { ...q.prayerBase }, itemBase: { ...q.itemBase } };
          if (isPrayer(target)) qada.prayerBase[target] = v;
          else if (v === 0) delete qada.itemBase[target];
          else qada.itemBase[target] = v;
          save({ qada });
        },

        resetQada: () => {
          const zeros = () => ({ fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 });
          save({
            qada: {
              prayerBase: zeros(),
              prayerMadeUp: zeros(),
              itemBase: {},
              itemMadeUp: {},
              log: [],
              countFrom: todayKey(),
            },
          });
        },

        updateSettings: (patch) => save({ settings: { ...get().settings, ...patch } }),

        setReflection: (date, text) => {
          if (!isEditable(date, todayKey())) return;
          const reflections = { ...get().reflections };
          if (text.trim() === '') delete reflections[date];
          else reflections[date] = text;
          save({ reflections });
        },

        importData: (data) => {
          const base = initialPersisted();
          set({
            ...base,
            ...data,
            settings: { ...base.settings, ...data.settings },
            qada: { ...base.qada, ...data.qada },
            onboardedAt: data.onboardedAt,
            startDate: data.startDate,
            setupPending: undefined,
            sampleBackup: undefined,
            webNoticeDismissed: get().webNoticeDismissed,
            onboarded: true,
            guide: 'done',
            lastSavedAt: Date.now(),
            guideStep: null,
          });
        },

        loadSampleData: () => {
          const s = get();
          if (s.sampleBackup) return;
          const today = todayKey();
          const demo = buildDemoState(today);
          save({
            ...demo,
            // The person's own settings (theme, lock, reminder) and name stay as they are.
            settings: s.settings,
            profile: s.profile,
            // From the Welcome screen: offer the guide over the sample data; no setup page after it.
            guide: s.onboarded ? 'done' : 'pending',
            setupPending: undefined,
            onboardedAt: fromKey(demo.startDate ?? today).getTime(),
            inboxReadAt: s.inboxReadAt,
            webNoticeDismissed: s.webNoticeDismissed,
            sampleBackup: ownDataOf(s),
          });
        },

        removeSampleData: () => {
          const s = get();
          const b = s.sampleBackup;
          if (!b) return;
          set({
            ...b,
            // Optional keys are listed: `set` merges, so a key missing from the backup would keep the sample value.
            onboardedAt: b.onboardedAt,
            startDate: b.startDate,
            setupPending: b.setupPending,
            reflections: b.reflections ?? {},
            settings: s.settings,
            profile: s.profile,
            webNoticeDismissed: s.webNoticeDismissed,
            sampleBackup: undefined,
            lastSavedAt: Date.now(),
            guideStep: null,
          });
        },

        dismissWebNotice: () => save({ webNoticeDismissed: true }),

        exportData: () =>
          JSON.stringify(
            {
              ...ownDataOf(get()),
              app: 'muhasabah',
              schemaVersion: SCHEMA_VERSION,
              exportedAt: new Date().toISOString(),
            },
            null,
            2,
          ),

        // Optional keys are cleared explicitly: `set` merges, so a missing key would keep its old value.
        resetAll: () =>
          set({
            ...initialPersisted(),
            onboardedAt: undefined,
            startDate: undefined,
            setupPending: undefined,
            sampleBackup: undefined,
            webNoticeDismissed: undefined,
            lastSavedAt: null,
            guideStep: null,
          }),

        loadDemoData: () => save({ ...buildDemoState(todayKey()) }),
      };

      function writeCount(date: DateKey, id: ItemId, n: number) {
        const itemLogs = { ...get().itemLogs };
        const day = { ...(itemLogs[date] ?? {}) };
        if (n <= 0) delete day[id];
        else day[id] = n;
        if (Object.keys(day).length === 0) delete itemLogs[date];
        else itemLogs[date] = day;
        save({ itemLogs });
      }
    },
    {
      name: 'muhasabah-v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => persistedOf(s),
      migrate: (persisted, version) => migrate(persisted, version),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<PersistedState>;
        const base = initialPersisted();
        return {
          ...current,
          ...p,
          settings: { ...base.settings, ...p.settings },
          qada: { ...base.qada, ...p.qada },
          dayOverrides: p.dayOverrides ?? {},
          reflections: p.reflections ?? {},
          profile: p.profile ?? base.profile,
          // Installs from before start dates: begin at the earliest record (else today).
          startDate: p.startDate ?? (p.onboarded ? inferStartDate({ prayers: p.prayers ?? {}, itemLogs: p.itemLogs ?? {} }, todayKey()) : undefined),
        };
      },
      onRehydrateStorage: () => () => {
        useAppStore.setState({ hasHydrated: true });
      },
    },
  ),
);

function bumpMadeUp(q: QadaState, target: QadaTarget, delta: 1 | -1): QadaState {
  const qada: QadaState = {
    ...q,
    prayerMadeUp: { ...q.prayerMadeUp },
    itemMadeUp: { ...q.itemMadeUp },
  };
  if (isPrayer(target)) qada.prayerMadeUp[target] = Math.max(0, qada.prayerMadeUp[target] + delta);
  else qada.itemMadeUp[target] = Math.max(0, (qada.itemMadeUp[target] ?? 0) + delta);
  return qada;
}
