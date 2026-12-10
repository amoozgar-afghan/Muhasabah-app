# daily log

Role: `.claude/agents/daily.md`. Newest notes on top in each section.

## Tasks
- [x] T05 Muhasabah — Obligatory
- [ ] T06 Muhasabah — Extra + Plan
- [ ] T11 Home dashboard
- [ ] T12 Report
- [ ] T10 Onboarding

## Notes
_(T## — what was done, deviations, decisions)_
- T05 — Obligatory view built (`muhasabah.tsx`, DateStrip, PrayerStar, StatusPopover, ItemRow). Extra tab is a "Coming soon" placeholder for T06. Deviation: popover caret is computed from the popover's own measured width / 5 columns (the 5 stars sit in equal flex columns) instead of per-star onLayout; same result. ItemRow already supports `planned` and the flexible "done elsewhere" dim state for T06. Dev-only "Add sample azkar" button shows when no obligatory azkar exist (T18 removes it). Selected date resets to today on focus when the day changed.

## Phone checks for Elias
- T05: Open Muhasabah tab. Tap each of the 5 prayers: popover appears under the row with the caret pointing at the tapped prayer; pick Masjid/Alone/Missed (phone ticks). Tap the same prayer and same status again: it clears. Tap outside the popover: it closes. Mark all 5: haptic plus toast "Muhasabah done for tonight...", and the chip star for today turns green.
- Tap an azkar row: multi-time rows add one star each tap and wrap to 0 after full; single rows toggle the check. Tap a date chip from 3 days ago, mark things, fully close and reopen the app: still there. Tap the Obligatory/Extra tabs (Extra is a placeholder until T06). "Edit" opens My List. With no azkar (fresh data) tap "Add sample azkar" (dev builds only).

## Requests (to other agents)
_(to: <agent> — what you need and why)_

## Waiting on
