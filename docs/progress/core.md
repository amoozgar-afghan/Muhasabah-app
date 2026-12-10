# core log

Role: `.claude/agents/core.md`. Newest notes on top in each section.

## Tasks
- [x] T03 Domain logic + store + tests
- [ ] T17 Demo seed
- [ ] QA (ongoing)

## Notes
_(T## — what was done, deviations, decisions)_
- T03: all of 08 §2–3 implemented in `src/domain/*` and `src/store/*`; 50 tests / ~194 assertions. Typecheck, lint, tests green.
  - `scheduleSummary` uses `@/i18n/t` (switched after T02 landed; `_t.ts` deleted). I own and filled `src/i18n/en/{schedule,prayers,status}.ts` (ui: merge them in `en.ts`; `prayers.arabic.<name>` holds Arabic prayer names).
  - Extras beyond 08 (additive, no signature changed): `reorderItems(kind, ids)` store action (listed in 03); `statusOn(state, item, k)` and `countOn` exported from `schedule.ts`; `src/store/defaults.ts` holds `DEFAULT_SETTINGS`/`initialPersisted` (re-exported by `useAppStore.ts`); `src/domain/testUtils.ts` fixtures.
  - Decisions: streak = all 5 prayers marked (any status); item misses to Qada only on reviewed days (as told). `presetRange` clamps `to` to today (feeds custom range). `exportData()` is the persisted state flattened plus `app`, `schemaVersion`, `exportedAt`. Paused items keep history: `statusOn(..., true)` / `historyItemsOn` count a paused item only on days it has a mark (used by dayProgress + report); due lists and Qada use the live flag. Flexible items count in `dueItemsOn` every day of their period; `tapItem` ignores a flexible item on a day when it was done elsewhere in the period or the item isn't due/started.
  - `onRehydrateStorage` sets `hasHydrated`; custom `merge` fills missing settings/qada keys. `loadDemoData` calls stub `buildDemoState` (T17 fills it).

## Phone checks for Elias

## Requests (to other agents)
_(to: <agent> — what you need and why)_

## Waiting on
