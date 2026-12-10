# 08 · Interfaces (exact contracts)

This file is the **contract between tasks**. If your task creates one of these files, implement exactly these exports and signatures (you may add private helpers). If your task uses one, import it by these names. Don't rename. If a contract is truly wrong, fix it here too and note it in `PROGRESS.md`.

Import alias: `@/` → `src/` (set in T01). Routes live in root `app/`. Examples below write `@/domain/...` meaning `src/domain/...`.

---

## 1. Versions (resolved 10 Dec 2026)

| Package | Version | Install with |
|---|---|---|
| expo | SDK **58** (`expo@~58`) — React Native 0.88, React 19.3 | `npx create-expo-app@latest` (pick SDK 58) |
| expo-router, expo-font, expo-haptics, expo-local-authentication, expo-notifications, expo-splash-screen, expo-status-bar, expo-system-ui, expo-constants, expo-linking | `~58.x` (same major as SDK) | `npx expo install <pkg>` |
| react-native-svg, @react-native-async-storage/async-storage, react-native-safe-area-context, react-native-screens, react-native-reanimated, @react-native-community/datetimepicker | whatever `npx expo install` picks | `npx expo install <pkg>` |
| @expo-google-fonts/marcellus, @expo-google-fonts/amiri, @expo-google-fonts/plus-jakarta-sans | latest | `npx expo install <pkg>` |
| zustand | 5.x | `npm i zustand` |
| date-fns | 4.x | `npm i date-fns` |
| jest-expo, jest, @types/jest | SDK-matched | `npx expo install jest-expo jest @types/jest --dev` |
| eas-cli (global, laptop) | ≥ 27.7 (28.2 available) | `npm i -g eas-cli` |

Toolchain on Elias's laptop (checked 10 Dec): Node 24.18, npm 11, JDK 17, Android SDK 36/37 + emulator + KVM, EAS logged in. No Watchman (fine).

No other runtime dependency is allowed. `nanoid` is NOT used (see `ids.ts`).

---

## 2. Domain (`src/domain/*`) — pure, no React/Expo imports

Types: exactly as in `docs/03-data-model.md` → `src/domain/types.ts`. Additions:

```ts
// types.ts (additions)
export type ZikrPickerCategory = 'morningEvening' | 'afterSalah' | 'beforeSleep' | 'anytime';
export interface Preset {
  id: string;
  kind: ItemKind;
  title: string;
  arabic?: string;
  note?: string;
  category: Category;
  group: DeedGroup;
  timesPerDay: number;
  schedule: Schedule;
  allowQada: boolean;
  pickerCategory?: ZikrPickerCategory; // azkar only
}
export type QadaTarget = PrayerName | ItemId;
export type DueStatus =
  | { kind: 'fixed'; done: number; target: number }
  | { kind: 'flexible'; done: number; target: 1; doneElsewhere: boolean; period: { from: DateKey; to: DateKey } };
export interface DueEntry { item: Item; status: DueStatus }
export interface Ratio { done: number; total: number }
export interface DayProgress { prayers: Ratio; azkar: Ratio; deeds: Ratio; pct: number } // pct 0..100 integer
```

### dates.ts
```ts
export function toKey(d: Date): DateKey;                 // local Y-M-D (date-fns format 'yyyy-MM-dd')
export function fromKey(k: DateKey): Date;               // local midnight (parse, not new Date(k))
export function todayKey(now?: Date): DateKey;
export function addDays(k: DateKey, n: number): DateKey;
export function diffDays(a: DateKey, b: DateKey): number; // a - b in whole days
export function dayOfWeek(k: DateKey): Weekday;          // 0 = Sunday
export function rangeKeys(from: DateKey, to: DateKey): DateKey[]; // inclusive, [] if from > to
export function weekRange(k: DateKey, weekStartsOn: 0 | 1 | 6): { from: DateKey; to: DateKey };
export function monthRange(k: DateKey): { from: DateKey; to: DateKey };
export function last7(today: DateKey): DateKey[];        // [today-6 … today]
export function isEditable(k: DateKey, today: DateKey): boolean; // today-6 ≤ k ≤ today
export function formatDay(k: DateKey): string;           // 'Thursday, 10 December'
export function formatShort(k: DateKey): string;         // 'Thu 10 Dec'
export function formatRange(from: DateKey, to: DateKey): string; // 'Fri 4 – Thu 10 Dec' / 'Mon 28 Dec – Sun 3 Jan'
export function formatMonth(k: DateKey): string;         // 'December 2026'
```
DateKey strings compare correctly with `<`/`>`; use that.

### hijri.ts — tabular (Kuwaiti) algorithm, then offset
```ts
export const HIJRI_MONTHS: readonly string[]; // 12 names, see 03-data-model
export interface HijriDate { year: number; month: number; day: number; monthName: string }
export function toHijri(k: DateKey, offset?: number): HijriDate; // offset shifts the Gregorian day first: toHijri(addDays(k, offset))
export function formatHijri(h: HijriDate): string;               // '29 Jumada al-Akhirah 1448'
```
Reference implementation (verified against Umm al-Qura, within ±1 day):
```ts
const gToJd = (y: number, m: number, d: number) => {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
};
const hToJd = (y: number, m: number, d: number) =>
  d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439.5 - 1;
const jdToHijri = (jd0: number) => {
  const jd = Math.floor(jd0) + 0.5;
  const year = Math.floor((30 * (jd - 1948439.5) + 10646) / 10631);
  const month = Math.min(12, Math.ceil((jd - (29 + hToJd(year, 1, 1))) / 29.5) + 1);
  const day = jd - hToJd(year, month, 1) + 1;
  return { year, month, day };
};
```
Test vectors (offset 0, exact for this algorithm): `2026-02-18 → 1 Ramadan 1447`, `2026-03-20 → 1 Shawwal 1447`, `2026-12-10 → 29 Jumada al-Akhirah 1448`, `2026-12-11 → 1 Rajab 1448`, `2024-01-01 → 19 Jumada al-Akhirah 1445`. With offset +1: `2026-12-10 → 1 Rajab 1448`.

### schedule.ts
```ts
export function isActiveOn(item: Item, k: DateKey): boolean;
export function isFlexible(s: Schedule): boolean;          // weeklyAny | monthlyAny
export function isFixedDue(item: Item, k: DateKey, hijriOffset: number): boolean; // includes isActiveOn
export function periodOf(item: Item, k: DateKey, weekStartsOn: 0 | 1 | 6): { from: DateKey; to: DateKey } | null; // null for fixed
export function dueItemsOn(state: PersistedState, k: DateKey, filter?: { kind?: ItemKind; category?: Category }): DueEntry[]; // sorted by item.order
export function scheduleSummary(item: Item): string;      // English, built from t(); see 04 §6 examples
export function itemsDueTomorrowForPlan(state: PersistedState, today: DateKey): Item[]; // extras fixed-due on today+1, plus flexible extras not done in their period containing today+1
```
Flexible item due rule: due every day `k` in its period where `isActiveOn(item, k)`; `done` = count on day `k`; `doneElsewhere` = some other day in the period (≤ today) has count ≥ 1.

### progress.ts / streak.ts
```ts
export function dayProgress(state: PersistedState, k: DateKey): DayProgress;
export function isReviewed(state: PersistedState, k: DateKey): boolean;
export function currentStreak(state: PersistedState, today: DateKey): number;
export function last7Nights(state: PersistedState, today: DateKey): { date: DateKey; reviewed: boolean }[]; // oldest first
```
Flexible done elsewhere: counts as **not due** that day (neither in done nor total). `pct = total === 0 ? 0 : Math.round(100 * done / total)` over all three groups combined.

### qada.ts
```ts
export function missedPrayerCount(state: PersistedState, p: PrayerName): number;
export function missedItemUnits(state: PersistedState, id: ItemId, today: DateKey): number;
export function prayerOwed(state: PersistedState, p: PrayerName): number;
export function itemOwed(state: PersistedState, id: ItemId, today: DateKey): number;
export interface QadaRow { target: QadaTarget; title: string; arabic?: string; owed: number; madeUp: number; base: number; missed: number; missedDates: DateKey[] }
export function qadaSummary(state: PersistedState, today: DateKey): {
  prayers: { totalOwed: number; totalEver: number; madeUp: number; rows: QadaRow[] }; // totalEver = Σ(base + missed)
  items: QadaRow[];
};
```
Items are scanned from `max(item.startDate, item.qadaSince ?? item.startDate)` to `today-1`.

### report.ts
```ts
export type StripCell = 'done' | 'partial' | 'none' | 'notDue';
export interface Report {
  from: DateKey; to: DateKey; days: DateKey[];
  prayers: { possible: number; prayed: number; masjid: number; alone: number; missed: number; unmarked: number;
             pct: { masjid: number; alone: number; missed: number }; // of marked, integers
             grid: Record<PrayerName, (PrayerStatus | null)[]>;   // aligned with days
             missedBy: Record<PrayerName, number> };
  azkar: { item: Item; daysDone: number; daysDue: number; strip: StripCell[] }[];
  deeds: { item: Item; done: number; target: number; pct: number }[];
}
export function buildReport(state: PersistedState, from: DateKey, to: DateKey, today: DateKey, weekStartsOn: 0 | 1 | 6): Report; // to clamped to today; max 366 days
export function planVsDone(state: PersistedState, k: DateKey): { item: Item; done: boolean }[];
export type RangePreset = 'thisWeek' | 'lastWeek' | 'last30' | 'thisMonth';
export function presetRange(p: RangePreset, today: DateKey, weekStartsOn: 0 | 1 | 6): { from: DateKey; to: DateKey };
```
Items only appear in a report if they were due at least once in the range. Deleted items are excluded.

### presets.ts / ids.ts
```ts
export const ZIKR_PRESETS: Preset[]; export const DEED_PRESETS: Preset[]; // content: docs/07-presets.md
export const ONBOARDING_PICKS: { key: string; title: string; arabic?: string; sub: string; presetIds: string[]; defaultOn: boolean }[];
export function presetById(id: string): Preset | undefined;
export function presetToItem(p: Preset, today: DateKey, order: number, id: ItemId, now: number): Item; // startDate = today; qadaSince = today if allowQada
export function newId(): ItemId; // Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
```

### demo seed RNG (`src/store/demoSeed.ts`)
`mulberry32(seed: number): () => number` with seed `1447`. `buildDemoState(today: DateKey): PersistedState`.

---

## 3. Store (`src/store/*`)

```ts
// useAppStore.ts
export interface AppState extends PersistedState {
  hasHydrated: boolean;         // transient
  lastSavedAt: number | null;   // transient
  // actions
  completeOnboarding(input: { name?: string; presetIds: string[]; reminderTime: { hour: number; minute: number } }): void;
  setPrayer(date: DateKey, prayer: PrayerName, status: PrayerStatus | null): void;
  tapItem(date: DateKey, id: ItemId): void;
  setItemCount(date: DateKey, id: ItemId, n: number): void;
  togglePlan(date: DateKey, id: ItemId): void;           // allowed: today-5 … today+1
  addItem(input: Omit<Item, 'id' | 'order' | 'createdAt'>): ItemId;
  addPreset(presetId: string): ItemId | null;            // null if an undeleted item with that presetId exists
  updateItem(id: ItemId, patch: Partial<Omit<Item, 'id' | 'kind' | 'createdAt'>>): void; // allowQada false→true sets qadaSince = today
  setItemActive(id: ItemId, active: boolean): void;
  deleteItem(id: ItemId): void;                          // soft: deletedAt = now
  qadaMadeUp(target: QadaTarget): void;                  // +1 madeUp, log with today; no-op if owed = 0
  qadaUndo(target: QadaTarget): void;                    // removes latest log entry for target, -1 madeUp
  qadaAddBase(target: QadaTarget, n: number): void;      // n may be negative; base never < 0
  updateSettings(patch: Partial<Settings>): void;
  exportData(): string;                                  // JSON.stringify(PersistedState, null, 2) with { exportedAt, app: 'muhasabah', schemaVersion }
  resetAll(): void;                                      // back to defaults, onboarded = false
  loadDemoData(): void;
}
export const useAppStore: UseBoundStore<...>;            // zustand v5 `create<AppState>()(persist(...))`
export const DEFAULT_SETTINGS: Settings;
export function initialPersisted(): PersistedState;
```
Persist: `name: 'muhasabah-v1'`, `version: 1`, `storage: createJSONStorage(() => AsyncStorage)`, `partialize` drops `hasHydrated`, `lastSavedAt` and functions, `onRehydrateStorage` sets `hasHydrated = true`, `migrate` from `migrations.ts`.

```ts
// selectors.ts — hooks; compute with useMemo over store slices (zustand v5: never return new objects from a selector without useShallow)
export function useToday(): DateKey;                     // re-renders on AppState 'active' if the day changed
export function useDayProgress(date: DateKey): DayProgress;
export function useDueItems(date: DateKey, filter?: { kind?: ItemKind; category?: Category }): DueEntry[];
export function useStreak(): { count: number; nights: { date: DateKey; reviewed: boolean }[] };
export function useReport(from: DateKey, to: DateKey): Report;
export function useQadaSummary(): ReturnType<typeof qadaSummary>;
export function useItems(kind: ItemKind): Item[];        // not deleted, sorted by order
export function useSettings(): Settings;
```
Zustand v5 rule: a selector like `s => ({a: s.a, b: s.b})` causes an infinite render loop. Select primitives/stable references, or wrap with `useShallow` from `zustand/react/shallow`. Derived data: select the raw slices, then `useMemo`.

---

## 4. Theme & i18n

```ts
// src/theme/tokens.ts
export type Palette = { bg: string; card: string; cardInner: string; archFill: string; nav: string; line: string; border: string; text: string; muted: string; navIdle: string; brass: string; brassHi: string; onBrass: string; arabic: string; masjid: string; alone: string; missed: string; extraTag: string; empty: string; emptyCell: string; uncheck: string; qadaTrack: string; popover: string; onPopover: string };
export const dark: Palette; export const light: Palette;
export const radius: { card: 24; sheet: 28; popover: 18; option: 13; input: 14; pill: 999; nav: 26 };
export const space: { xs: 4; sm: 8; md: 12; lg: 16; xl: 20; xxl: 24; xxxl: 32 };
export const fonts: { title: 'Marcellus_400Regular'; body: 'PlusJakartaSans_400Regular'; semibold: 'PlusJakartaSans_600SemiBold'; bold: 'PlusJakartaSans_700Bold'; extrabold: 'PlusJakartaSans_800ExtraBold'; arabic: 'Amiri_400Regular'; arabicBold: 'Amiri_700Bold' };
// onPopover: dark '#13241F', light '#F3EEE3' (text on the popover)

// src/theme/ThemeProvider.tsx
export function ThemeProvider(props: { children: React.ReactNode }): JSX.Element; // reads settings.theme + useColorScheme()
export function useTheme(): { colors: Palette; scheme: 'dark' | 'light'; radius: typeof radius; space: typeof space; fonts: typeof fonts; arabicSize: number }; // arabicSize 16 | 20
```

```ts
// src/i18n/en/<namespace>.ts — one file per namespace, owned by one agent (docs/09-agents.md)
export default { cancel: 'Cancel', save: 'Save', delete: 'Delete' } as const;   // e.g. en/common.ts
// src/i18n/en.ts — only imports and merges, owned by ui
import common from './en/common'; /* … */ export const en = { common, tabs, /* … */ } as const;
// src/i18n/t.ts
export function t(key: string, vars?: Record<string, string | number>): string; // dot path, '{n}' interpolation; returns key if missing (and console.warn in __DEV__)
```
Key namespaces and owners: ui `common, tabs, a11y` · core `prayers, status, schedule` · daily `muhasabah, home, report, onboarding, toast` · manage `myList, item, qada, settings` · platform `lock, reminders`. Add keys only to your own namespace files.

---

## 5. Components (`src/components/*`) — props

```ts
Text.tsx:   Title, CardTitle, Big, Body, BodyStrong, Meta, Tag, Arabic   // all: (props: TextProps & { color?: keyof Palette }) ; Arabic sets writingDirection rtl + arabicSize
Star.tsx:            { size: number; fill?: string; stroke?: string; strokeWidth?: number; dashed?: boolean }
StarWatermark.tsx:   {}                                  // absolute, top-right, pointerEvents none
Card.tsx:            { children; style?; padded?: boolean } // default padded
ArchCard.tsx:        { children; style? }                // SVG arch outline behind content
Pill.tsx:            { label: string; variant: 'obligatory' | 'extra' | 'planned' | 'saved' | 'neutral' }
Toggle.tsx:          { value: boolean; onChange(v: boolean): void; accessibilityLabel: string; disabled?: boolean }
Segmented.tsx:       { options: { key: string; label: string }[]; value: string; onChange(key: string): void; variant: 'underline' | 'pill' }
CheckCircle.tsx:     { checked: boolean; size?: number }  // 28
StepDots.tsx:        { done: number; total: number; size?: number } // 11px stars
Bar.tsx:             { value: number; max: number; color?: keyof Palette; trackColor?: keyof Palette; height?: number }
ProgressRing.tsx:    { pct: number; size?: number; stroke?: number; children? }
SavedPill.tsx:       {}                                  // reads lastSavedAt; 'Saved just now' (<60 s) else 'Saved 9:42 PM'; hidden if null
ScreenHeader.tsx:    { title: string; overline?: string; right?: React.ReactNode }
Sheet.tsx:           { children; title?: string; footer?: React.ReactNode } // content wrapper for formSheet routes (padding, handle, title)
Toast.tsx:           export function showToast(msg: string): void; export function ToastHost(): JSX.Element // mounted once in root layout
DateStrip.tsx:       { days: DateKey[]; selected: DateKey; onSelect(k: DateKey): void; reviewed: Record<DateKey, boolean> }
PrayerStar.tsx:      { prayer: PrayerName; status: PrayerStatus | null; onPress(): void; selected: boolean }
StatusPopover.tsx:   { visible: boolean; anchorIndex: 0 | 1 | 2 | 3 | 4; current: PrayerStatus | null; onPick(s: PrayerStatus | null): void; onClose(): void }
ItemRow.tsx:         { item: Item; status: DueStatus; onPress(): void; planned?: boolean; subtitle?: string }
ItemForm.tsx:        { kind: ItemKind; initial?: Item; onSubmit(values: ItemFormValues): void; onDelete?(): void }
icons.tsx:           Home, ReportIcon, Crescent, QadaIcon, ListIcon, Gear, Check, X, Mosque, Person, Plus, Search, ChevronLeft, ChevronRight, Lock — each ({ size?: number; color: string })
```
`ItemFormValues = Pick<Item, 'title' | 'arabic' | 'note' | 'category' | 'group' | 'timesPerDay' | 'schedule' | 'startDate' | 'endDate' | 'allowQada'>`.

Sheets = Expo Router stack routes with `presentation: 'formSheet'`, `sheetAllowedDetents: [0.6, 1]` (Android max 3 detents), `sheetGrabberVisible: true`, content wrapped in `<Sheet>`. Confirm dialogs = RN `Alert.alert`. Pickers for time/date = `DateTimePickerAndroid.open({ mode: 'time' | 'date', value, onChange })` from `@react-native-community/datetimepicker` (on iOS render inline `<DateTimePicker display="spinner" />`).

---

## 6. Features

```ts
// src/features/lock/lockService.ts
export type LockCheck = { ok: true } | { ok: false; reason: 'noScreenLock' | 'cancelled' | 'error'; message?: string };
export async function canUseLock(): Promise<LockCheck>;   // getEnrolledLevelAsync() !== SecurityLevel.NONE
export async function authenticate(): Promise<LockCheck>; // authenticateAsync({ promptMessage: t('lock.prompt'), promptSubtitle: t('lock.subtitle'), cancelLabel: t('common.cancel'), disableDeviceFallback: false, requireConfirmation: false })
export async function enableLock(): Promise<LockCheck>;   // canUseLock → authenticate → caller saves appLock=true

// src/features/lock/LockGate.tsx
export function LockGate(props: { children: React.ReactNode }): JSX.Element;
// src/features/lock/LockScreen.tsx
export function LockScreen(props: { onUnlock?: () => void; cover?: boolean }): JSX.Element; // cover = no button (privacy cover)

// src/features/reminders/reminderService.ts
export const CHANNEL_ID = 'muhasabah';
export async function ensurePermission(): Promise<boolean>;             // getPermissionsAsync → requestPermissionsAsync if needed
export async function syncReminders(s: Settings): Promise<void>;       // cancelAllScheduled → if enabled & permitted: channel + DAILY at reminderTime (+ 23:00 nudge)
export function useNotificationDeepLink(): void;                       // used in root layout: last response on cold start + listener → router.push('/(tabs)/muhasabah')
```
Notifications: call `Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) })` at module scope in `app/_layout.tsx` (on Android `shouldPlaySound: false` hides the heads-up banner). Deep link pattern from the docs: `Notifications.getLastNotificationResponse()` (sync) on mount + `addNotificationResponseReceivedListener`, then `router.push(data.url)` and `Notifications.clearLastNotificationResponse()`. Trigger: `{ type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL_ID }`. Channel: `setNotificationChannelAsync(CHANNEL_ID, { name: 'Nightly Muhasabah', importance: AndroidImportance.DEFAULT })`. Field names checked against SDK 58 docs on 10 Dec; re-check if something errors.

---

## 7. Route map (Expo Router)

```
app/_layout.tsx            Stack; wraps: SafeAreaProvider > ThemeProvider > LockGate > Stack, plus <ToastHost/>; keeps splash until fonts loaded && hasHydrated
app/index.tsx              <Redirect> to /onboarding or /(tabs)
app/onboarding.tsx
app/(tabs)/_layout.tsx     Tabs + custom tabBar; order: index, report, muhasabah, qada, my-list
app/(tabs)/index.tsx | report.tsx | muhasabah.tsx | qada.tsx | my-list.tsx
app/settings.tsx           push
app/item/[id].tsx          formSheet (edit)
app/add/zikr.tsx | add/deed.tsx | add/custom.tsx   formSheet (custom takes ?kind=zikr|deed)
app/schedule/[id].tsx      formSheet
app/report-range.tsx       formSheet; writes the chosen range to a tiny non-persisted zustand store `src/store/reportRange.ts` (`useReportRange: { mode: 'week'|'month'|'custom'; anchor: DateKey; from?: DateKey; to?: DateKey; set(...) }`) then router.back()
app/qada-add.tsx           formSheet
```
