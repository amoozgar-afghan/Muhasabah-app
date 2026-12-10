# daily log

Role: `.claude/agents/daily.md`. Newest notes on top in each section.

## Tasks
- [x] T05 Muhasabah — Obligatory
- [x] T06 Muhasabah — Extra + Plan
- [x] T11 Home dashboard
- [x] T12 Report
- [ ] T10 Onboarding

## Notes
_(T## — what was done, deviations, decisions)_
- T12 — Report + range sheet. Pure helpers in `src/domain/daily-report.ts` (resolveRange, shiftAnchor, canGoNext, rangeLabel, isValidCustom; tested incl. 25 Nov - 5 Dec). Uses core's `src/store/reportRange.ts` and `useReport`, so week totals come from the same `buildReport` as Home (same weekRange). Custom pill opens the sheet and only switches mode on "Show report"; custom mode hides the arrows. Month grid = compact 14px dots scrolling sideways with fixed prayer labels; azkar rows in long ranges show a bar instead of stars. Missed card text uses `colors.bg` on the red card. Also: Home week grid a11y label now uses formatShort.
- T11 — Home built. Pure `buildHomeModel(state, today)` in `src/domain/daily-home.ts` feeds all four cards (StreakCard, TodayCard, WeekPrayerGrid, PlanVsDoneCard); the screen only renders it. Test `src/domain/__tests__/daily-home.test.ts` runs it on the demo fixture (streak 12, today pct 65 with 13/20, CTA "continue", week 26/30 with 20/6/3 when weekStartsOn=6, equals buildReport). `__DEV__` long-press on the greeting calls `loadDemoData()`. Note: with demo data the "done" count is 13 of 20 (prayers 4/5, azkar 7/11, deeds 2/4).
- T06 — Extra view: groups via `src/domain/daily-extra.ts` (`groupExtras`, tested) -> night / quran / charity+other / extra azkar, empty groups hidden; rows show scheduleSummary + note, PLANNED pill from `plans[selected]`, flexible done-elsewhere dimmed and untappable (in `ItemRow`). `PlanCard` (props `{date, items, planned, onToggle}`) plans `selected+1` from `itemsDueTomorrowForPlan`; shown for every selected date. `togglePlan`/`itemsDueTomorrowForPlan` were already unit-tested by core, so no duplicate tests.
- T05 — Obligatory view built (`muhasabah.tsx`, DateStrip, PrayerStar, StatusPopover, ItemRow). Extra tab is a "Coming soon" placeholder for T06. Deviation: popover caret is computed from the popover's own measured width / 5 columns (the 5 stars sit in equal flex columns) instead of per-star onLayout; same result. ItemRow already supports `planned` and the flexible "done elsewhere" dim state for T06. Dev-only "Add sample azkar" button shows when no obligatory azkar exist (T18 removes it). Selected date resets to today on focus when the day changed.

## Phone checks for Elias
- T12: Report tab on demo data. Week: "26 of 30 prayed" (same as Home's week card), Masjid 20 / Alone 6 / Missed 3, grid 5 rows x 7 days, red missed card with per-prayer counts and a button to Qada. Tap the right arrow on the current week: it is disabled. Left arrow goes back a week. Month: grid scrolls sideways; arrows step by month. Tap Custom range (or the date row): sheet opens; pick From 25 Nov and To 5 Dec, button says "Show report for 11 days", tap it: report shows that range with no arrows. Quick picks fill the dates. Dates after today cannot be chosen.
- T11: Home tab. Fresh data: streak 0, button "Begin tonight's Muhasabah", plan card says to plan tomorrow. Long-press the greeting (dev build only): demo data loads, streak 12, ring 65%, week shows 26 of 30 prayed. Tap the button: goes to Muhasabah. Mark one prayer then return: button says "Continue..."; mark all 5: "Tonight's Muhasabah is done" with a tick and streak +1. "Report" opens Report tab, gear opens Settings. Plan some extras for today yesterday-night (or via a date chip) and see them under Plan vs done.
- T06: Muhasabah > Extra. Groups appear only if you have extras; with none you see "No extras yet" and a button to My List. Tap an extra row: check/step toggles. In "Plan for tomorrow" tap chips: they turn brass with a tick and the footer count updates. Tap yesterday's date chip: rows planned from the day before show PLANNED. A weekly extra done on another day this week appears dimmed with "Done this week" and cannot be tapped.
- T05: Open Muhasabah tab. Tap each of the 5 prayers: popover appears under the row with the caret pointing at the tapped prayer; pick Masjid/Alone/Missed (phone ticks). Tap the same prayer and same status again: it clears. Tap outside the popover: it closes. Mark all 5: haptic plus toast "Muhasabah done for tonight...", and the chip star for today turns green.
- Tap an azkar row: multi-time rows add one star each tap and wrap to 0 after full; single rows toggle the check. Tap a date chip from 3 days ago, mark things, fully close and reopen the app: still there. Tap the Obligatory/Extra tabs (Extra is a placeholder until T06). "Edit" opens My List. With no azkar (fresh data) tap "Add sample azkar" (dev builds only).

## Requests (to other agents)
_(to: <agent> — what you need and why)_

## Waiting on
