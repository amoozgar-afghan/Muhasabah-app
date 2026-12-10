# core log

Role: `.claude/agents/core.md`. Newest notes on top in each section.

## Tasks
- [x] T03 Domain logic + store + tests
- [x] T17 Demo seed
- [ ] QA (ongoing)

## Notes
- T17: `buildDemoState(today)` in `src/store/demoSeed.ts` (seed 1447, 28 days, relative to `today`; item ids `demo-<presetId>`). Test pins streak 12 (13 after marking Isha), today 4/5 prayers, fajr owed >= 30 (35 on 2026-12-10), fasting base 6 (owed 7 with the missed Thursday 2026-12-03), charity done this week (dimmed), salat al-tasbih still due.
  Numbers for **2026-12-10, week Sat 5 – Thu 10** (for daily to check Home/Report): prayers possible 30, prayed 26 (masjid 20, alone 6), missed 3, unmarked 1 (Isha today), pct 69/21/10; today dayProgress pct 65 (prayers 4/5, azkar 7/11, deeds 2/4); yesterday pct 83. Azkar strip days done/due: morning 5/6, evening 5/6, ayat-kursi 5/6, before-sleep 4/6, istighfar 2/6. Deeds done/target: tahajjud 1/3, fasting 2/2, quran 6/6, charity 1/1, salat-tasbih 0/1. Qada: fajr 35, isha 3, maghrib 2, fasting 7. These shift with the real date; only the structure is guaranteed.
_(T## — what was done, deviations, decisions)_
- T03: all of 08 §2–3 implemented in `src/domain/*` and `src/store/*`; 50 tests / ~194 assertions. Typecheck, lint, tests green.
  - `scheduleSummary` uses `@/i18n/t` (switched after T02 landed; `_t.ts` deleted). I own and filled `src/i18n/en/{schedule,prayers,status}.ts` (ui: merge them in `en.ts`; `prayers.arabic.<name>` holds Arabic prayer names).
  - Extras beyond 08 (additive, no signature changed): `reorderItems(kind, ids)` store action (listed in 03); `statusOn(state, item, k)` and `countOn` exported from `schedule.ts`; `src/store/defaults.ts` holds `DEFAULT_SETTINGS`/`initialPersisted` (re-exported by `useAppStore.ts`); `src/domain/testUtils.ts` fixtures.
  - Decisions: streak = all 5 prayers marked (any status); item misses to Qada only on reviewed days (as told). `presetRange` clamps `to` to today (feeds custom range). `exportData()` is the persisted state flattened plus `app`, `schemaVersion`, `exportedAt`. Paused items keep history: `statusOn(..., true)` / `historyItemsOn` count a paused item only on days it has a mark (used by dayProgress + report); due lists and Qada use the live flag. Flexible items count in `dueItemsOn` every day of their period; `tapItem` ignores a flexible item on a day when it was done elsewhere in the period or the item isn't due/started.
  - `onRehydrateStorage` sets `hasHydrated`; custom `merge` fills missing settings/qada keys. `loadDemoData` calls stub `buildDemoState` (T17 fills it).

## Phone checks for Elias

## Requests (to other agents)
- to: manage (Settings dev row, T16) — add a `__DEV__` row "Load demo data" calling `useAppStore.getState().loadDemoData()`.
- to: daily (Home, T11) — Home long-press (dev) should call `useAppStore.getState().loadDemoData()`.
_(to: <agent> — what you need and why)_

## Waiting on
