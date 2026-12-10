# 04 · Screens & UX

Each screen lists: route, reference design file, content, interactions, data (selectors/actions), and states. **Designs are not final.** Elias will refine pages during development. Build every screen from the shared components and tokens so a redesign means editing one route file, not the logic.

Navigation: 5 tabs — **Home · Report · Muhasabah (center star) · Qada · My List**. Settings opens from the gear on Home (stack push). Sheets/modals are stack routes.

---

## 1. Onboarding — `app/onboarding.tsx` — `design/v2/Onboarding.html`
- Shown when `!onboarded` (redirect in root layout after hydration).
- Header arch with Arabic: حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا ; title "What will you hold yourself to?"; sub "Pick a few to start. Add your own or change them any time in My List."
- Locked card: "Five daily prayers — Always tracked".
- 8 preset cards (toggle): Morning & evening azkar · Ayat al-Kursi (after each prayer) · Tahajjud · Fasting · Quran recitation · Surah Al-Kahf (Fridays) · Charity (weekly) · Salat al-Tasbih (weekly). Defaults on: first 3 + Quran.
- Optional "Your name" input (for Home greeting).
- Reminder row: "Nightly Muhasabah reminder · Review today, plan tomorrow · 9:30 PM" (tap → time picker).
- CTA "Continue with N picks" → `completeOnboarding()` → request notification permission → schedule reminder → `router.replace('/(tabs)/muhasabah')`. "Skip" = same with no presets.

## 2. Home — `app/(tabs)/index.tsx` — `design/v2/Home.html`
- Top: "Thu 10 Dec · 1 Rajab 1448" (Gregorian + Hijri), "Assalamu alaikum," + name; gear button → `/settings`.
- Streak card: big number + "nights of Muhasabah", note "Your streak grows each night you review your day honestly.", 7 star row (last 7 nights), CTA button "Begin tonight's Muhasabah" (or "Continue tonight's Muhasabah" / "Tonight's Muhasabah is done ✓").
- Today card: ProgressRing pct + "13 of 18 done" + 3 bars (Prayers, Azkar, Good deeds).
- This week's prayers: 7 rows (day letters) × 5 dots; today highlighted; legend totals Masjid / Alone / Missed; "Report" link.
- Plan vs done: today's planned items with check state; "3 of 4". Empty: "Plan tomorrow tonight in Muhasabah → Extra."
- Data: `dayProgress(today)`, `currentStreak`, `last7Nights`, `buildReport(weekRange)`, `plans[today]`.

## 3. Muhasabah — `app/(tabs)/muhasabah.tsx` — `design/v2/Muhasabah.html`, `MuhasabahExtra.html`
Header: formatted selected date + title "Muhasabah" + `SavedPill` ("Saved 9:42 PM" / "Saved just now").
- **DateStrip**: 7 arch chips, last 6 days + today (today last, selected by default). Selected = brass bg. Small star under each = green if `isReviewed`. Selected date stored in local state (reset to today on tab focus if the app day changed).
- **Segmented underline**: Obligatory | Extra (local state, remember last choice in memory only).

### Obligatory view
- Card "Five prayers" + "x of 5 marked". 5 `PrayerStar`s: unmarked = dashed brass star outline + "Tap"; marked = colored circle with icon + status label colored.
- Tap a prayer → `StatusPopover` under the row (caret pointing at the prayer) with 3 big options: Masjid "with jamaah" / Alone "on my own" / Missed "not prayed". Tapping current status again clears it. Pick = save + haptic + close. Tap outside closes.
- Card "Daily azkar" (obligatory azkar due on this date) + "Edit" link → My List. Rows: title, Arabic line, right side = `CheckCircle` (timesPerDay = 1) or `StepDots` + "2 of 5 today" (timesPerDay > 1). Tap = `tapItem`.
- Obligatory deeds due (if any) listed in the same style in a card "Obligatory deeds".
- Footer note: "Every tap saves on its own. You can come back to any of the last 7 days."
- Empty azkar state: "No azkar yet. Add from My List."

### Extra view
- Groups as cards: "Night prayer & fasting" (group night), "Quran & learning" (quran), "Charity & others" (charity, other) and "Extra azkar". Rows: title, sub = schedule summary (+ note), `PLANNED` pill if in `plans[selectedDate]`, check/dots on the right. Flexible item done elsewhere this period → dimmed with "Done this week".
- **Plan for tomorrow** ArchCard (only when selectedDate = today; for past dates show "Plan for {next day}" too, it's fine): title, "Friday, 11 December · tick what you intend", chips of extras that are fixed-due tomorrow + flexible ones not yet done this period. Tap chip = `togglePlan(tomorrow, id)`. Footer "N planned. Tomorrow night you'll see plan vs done."

## 4. Report — `app/(tabs)/report.tsx` — `design/v2/Report.html`, `ReportRange.html`
- Segmented pill: Week | Month | Custom range. Range row with ‹ label › (e.g. "Fri 4 – Thu 10 Dec", "December 2026"). Custom opens `/report-range` sheet: from/to pickers + quick picks (Last 7 days, Last 30, This Hijri month, Ramadan 1447) — quick picks optional.
- Prayers card: big "28 of 35 prayed", 3 stat tiles MASJID / ALONE / MISSED (count + %), grid prayer × day (week view: 7 columns with day letters; month view: compact dots, horizontal scroll ok).
- Missed card (red tint): "7 prayers missed this week", "Fajr 3 · Dhuhr 1 · Asr 1 · Isha 2", button "Make them up in Qada" → Qada tab.
- Azkar card: rows "Morning azkar ●●●●●○● 6/7".
- Good deeds card: rows "Quran, 2 pages a day — 6 / 7" with bar + %.
- Data: `buildReport(from, to)`.

## 5. Qada — `app/(tabs)/qada.tsx` — `design/v2/Qada.html`
- Title "Qada", sub "What you still owe, and what you've made up", gear/Settings link.
- Hero: big number "23 prayers left", "41 of 64 made up. Missed prayers from your Muhasabah land here."
- Prayers list: name + Arabic + remaining count + "Made up" button (+1). Long-press the row → "Undo last" (qadaUndo). Remaining 0 → muted check.
- "Other deeds to make up": rows with name, sub ("From Ramadan 1447 · 2 of 6 made up" / "Missed Tue and Wed"), remaining, progress bar (masjid green done / qadaTrack remaining), "Made up" button.
- Link "Add older missed prayers or fasts" → `/qada-add` sheet: choose target (prayer or qada-enabled deed) + number stepper → `qadaAddBase`.
- Note "Choose which deeds can be made up in Settings".
- Empty: "Nothing to make up. Alhamdulillah."

## 6. My List — `app/(tabs)/my-list.tsx` — `design/v2/MyList.html`
- Segmented: "Azkar · 5" | "Good deeds · 8".
- Primary button "Add zikr" / "Add good deed".
- Rows: name, Arabic (if any), tag OBLIGATORY (brass) / EXTRA (blue), schedule summary ("5 times a day · every day", "Mon & Thu", "Once a week", "13–15 of each Hijri month"), active Toggle on the right. Tap row → `/item/[id]`.
- Footer: "Tap an item to edit it. Switch off to pause without losing its history."
- Reorder: nice-to-have (cut first).

### Add zikr — `app/add/zikr.tsx` — `design/v2/AddZikr.html`
Search input, category chips (All, Morning & evening, After salah, Before sleep, Anytime), preset rows (name, Arabic, when) with "+" or "Added" state, top card "Write my own zikr — Any text, how often, which days" → `/add/custom?kind=zikr`.

### Add good deed — `app/add/deed.tsx`
Same pattern with deed presets (see 07-presets). Picking Fasting or Tahajjud → creates item then opens `/schedule/[id]`.

### Write my own / Edit item — `app/add/custom.tsx`, `app/item/[id].tsx` — `design/v2/AddItem.html`
One shared `ItemForm` component: Title*, Arabic text (optional, RTL input), Note (optional), Obligatory | Extra, Times per day stepper (1–10), Schedule picker (Every day / Weekdays chips / Once a week / Once a month / Hijri days / Once on date), Start/End date (deeds only, optional), "Can be made up (Qada)" toggle (deeds), Delete (edit only, confirm). Save button IS allowed here (forms, not Muhasabah).

### Schedule sheet — `app/schedule/[id].tsx` — `design/v2/EditDeed.html`
For Fasting: radio cards "Mondays & Thursdays · Two days every week" / "3 days every month · The white days, 13th to 15th of each Hijri month" / "Every day · For a set period, e.g. first 9 days of Dhul Hijjah" (shows start/end) / "Days I choose · Pick weekdays or dates yourself" (shows weekday chips). Toggles: "Make up missed fasts in Qada", "Remind me the night before" (V1: just stored; reminder body mentions planned items — optional). For Tahajjud: "Every night" / "Nights I choose" (weekday chips). CTA "Save schedule".

## 7. Settings — `app/settings.tsx` — `design/v2/Settings.html`
Sections: REMINDERS (Nightly Muhasabah toggle, Reminder time, Gentle nudge toggle) · PRIVACY (App lock toggle with sub "Use your phone's fingerprint, face, PIN, pattern or password", Lock after) · MAKE UP WHEN MISSED (QADA) (Obligatory prayers "Always", then each deed with toggle; note "Missed items you switch on here show up on the Qada page.") · APPEARANCE (Theme, Arabic text size, Week starts on, Hijri date adjustment) · DATA (Export my data, Reset all data, [dev] Load demo data) · About (version, hadith line).

## 8. Lock screen — `src/features/lock/LockScreen.tsx` (no design yet)
Full-screen `bg`, StarWatermark, centered brass star with crescent, "Muhasabah is locked", button "Unlock" (brass). Auto-prompts once on show. Privacy cover (when backgrounded) = same view without the button.

## Interaction & feel
- Haptics: `selectionAsync` on status pick/tap item; `notificationAsync(Success)` when a day becomes fully reviewed (and show a small toast "Muhasabah done for tonight. May Allah accept.").
- Never block with spinners; storage is sync from the user's point of view.
- All lists scroll under the floating nav (bottom padding 120).
- Dates in UI: "Thursday, 10 December"; Hijri: "1 Rajab 1448".
