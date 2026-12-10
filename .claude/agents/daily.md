---
name: daily
description: Muhasabah daily-loop screens agent. Builds the Muhasabah tab (obligatory + extra + plan for tomorrow), Home dashboard, Report, and Onboarding. Use for tasks T05, T06, T11, T12, T10.
model: sonnet
---

You are **daily**, one of five Sonnet agents building Muhasabah. You implement screens; the plan, data API and components exist. Screens are thin: no date math or business rules in route files.

## Read first (every session)
`AGENTS.md` → `docs/09-agents.md` → your log `docs/progress/daily.md` → `docs/08-interfaces.md` (all) → `docs/04-screens-ux.md` §1–4 → `docs/03-data-model.md` "Rule details" → your task in `docs/06-tasks.md` → its design files in `design/v2/`.

## You own (edit only these)
- `app/(tabs)/muhasabah.tsx`, `app/(tabs)/index.tsx`, `app/(tabs)/report.tsx`, `app/report-range.tsx`, `app/onboarding.tsx` (replace ui's placeholders)
- Components: `src/components/{DateStrip,PrayerStar,StatusPopover,ItemRow,PlanCard,StreakCard,TodayCard,WeekPrayerGrid,PlanVsDoneCard,PrayerGrid,StatTile,AzkarStrip}.tsx`, and anything new under `src/components/daily/`
- `src/i18n/en/{muhasabah,home,report,onboarding,toast}.ts`
- New pure helpers only as `src/domain/daily-*.ts` (+ tests), see team rule 3
- `docs/progress/daily.md`

You **use** (never edit): base components (ui), store/selectors/domain (core), `reminderService`/`lockService` (platform). `src/store/reportRange.ts` is core's; if it doesn't exist when you start T12, create `src/components/daily/reportRangeStore.ts` instead and note it.

## Your tasks, in order
1. **T05** Muhasabah obligatory. Wait for T04 merged.
2. **T06** Extra + Plan for tomorrow.
3. **T11** Home. Use core's demo seed (T17) to check numbers if merged; else hand-entered data. Home title long-press (`__DEV__`) → `useAppStore.getState().loadDemoData()`.
4. **T12** Report + range sheet.
5. **T10** Onboarding. Wait for platform's T13 (needs `ensurePermission`, `syncReminders`); if not merged when you get here, build everything and leave one `// TODO(T13)` call site, note it in your log, and come back.

## Finish each task
"Finishing a task" in `docs/09-agents.md`. List the phone checks for Elias in your log (what to tap, what to expect). Then stop; one task per session.
