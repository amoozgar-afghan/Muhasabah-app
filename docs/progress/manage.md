# manage log

Role: `.claude/agents/manage.md`. Newest notes on top in each section.

## Tasks
- [x] T07 My List + item form
- [x] T08 Preset pickers
- [x] T09 Schedule sheet
- [x] T15 Qada
- [x] T16 Settings

## Notes
- T16: `app/settings.tsx` + `SettingsRow` + `components/manage/OptionModal.tsx` (RN Modal option list instead of Alert, since Android Alert caps at 3 buttons). Sections: Reminders, Privacy, Qada (every non-deleted deed), Appearance (Hijri row shows live date), Data (export via Share, double-confirm reset -> `resetAll`, `syncReminders(DEFAULT_SETTINGS)`, `/onboarding`), `__DEV__` Developer (Load demo data, Test reminder in 2 min), About (expo-constants version + Umar's saying as the hadith/athar line, change if Elias prefers another). Reminder toggle: `ensurePermission` then `syncReminders` after every reminder change; nudge disabled while reminders off. App lock: `enableLock()` then `appLock: true`; off needs no prompt. Language row from the design is omitted (V1 English only). Settings back arrow is a custom header since the route is a pushed screen.
- T15: Qada tab (hero ring + prayers + item cards with progress bar, empty card when nothing owed, add-older link), `QadaRow` (long-press or a11y action -> undo Alert), `app/qada-add.tsx` (prayers + qada-enabled deeds, stepper/field 1-999, "Add N"). Item sub-line logic in `src/domain/manage-qada.ts` (tested). Rows stay visible at 0 owed (muted check) so undo remains reachable; deed cards show only when base+missed > 0. Ring uses the brass ProgressRing from ui.
- T09: `app/schedule/[id].tsx` + pure `src/domain/manage-schedule.ts` (tested incl. white days due 2026-12-23..25, not 22/26). Fasting: Mon&Thu / white days / period (start+end required) / days I choose; Tahajjud and other items: every day / choose days. Qada toggle for fasting and other deeds. Fasting drops endDate outside "period". Picker opens it with `?from=add` so Save returns to My List (`dismissAll`); from the item form link it just goes back. "Remind me the night before" left out (per task).
- T08: `app/add/{zikr,deed}.tsx` share `components/manage/PresetPicker.tsx` (+ `PresetRow`); search/filter logic in `src/domain/manage-presets.ts` (tested). Opening "Write my own" from a picker stacks custom on top; its `router.dismissAll()` after Save returns to My List. Fasting/Tahajjud add routes to `/item/[id]` until T09.
- T07: My List (segmented azkar/deeds, rows with pill, summary, pause toggle), `ItemForm` (exports `ItemFormValues`), `WeekdayChips`, `app/add/custom.tsx`, `app/item/[id].tsx`. Pure logic in `src/domain/manage-form.ts` (+test). Extra helpers in `src/components/manage/` (DateRow, ManageItemRow).
  - Deviation: Add buttons route to `/add/custom?kind=` until T08 (TODO in my-list.tsx). After add, `router.dismissAll()`.
  - Deeds show Start/End date rows and the Qada toggle; zikr hide them. hijriDays schedules show read-only with a link to `/schedule/[id]` (T09 not built yet).
  - Edit keeps an unchanged past "once" date valid.

## Phone checks for Elias
- T16: Settings (gear on Qada tab opens it). Theme flips immediately; Arabic size changes Arabic text; Week starts moves the Home week grid and Report weeks; Hijri adjustment moves the Home date and the row shows today's Hijri date.
- Reminders: turn on > permission prompt > tap "Test reminder in 2 min" (dev) and lock the phone; notification arrives and opens Muhasabah. Change the time: Android time picker opens, new time shows.
- App lock: toggle on (needs a phone screen lock; without one a message shows); background the app and return to see the lock. Lock after options change the grace period.
- Qada toggles: switch a deed on/off and see it appear/disappear on the Qada tab (it only shows with misses or a base).
- Export opens the share sheet. Reset asks twice, then lands on onboarding. "Load demo data" fills the app.
- T15: mark Fajr missed yesterday in Muhasabah: Qada shows Fajr 1 more. Tap "Made up": it drops; long-press the row and confirm "Undo": it comes back. Add older: pick Fasting, 6 > card shows "From earlier · 0 of 6 made up". With nothing owed the "Nothing to make up" card appears.
- T09: Add good deed > Fasting: schedule sheet opens. Pick "3 days every month", save; Muhasabah shows Fasting only on Hijri 13-15 (23-25 Dec 2026). Try "Every day" with start/end dates and "Days I choose" with chips (Save disabled until valid). Add Tahajjud: "Nights I choose" works.
- T08: My List > Add zikr: search "kursi" and then "الكرسي" both find Ayat al-Kursi; tap + shows "Added" and the item appears in My List. Chips filter. "Write my own" opens the form; saving returns to My List.
- T07: My List > Add zikr: fill title, pick Some days (Save disabled with no day), save; it appears in the list and in Muhasabah.
- Tap a row to edit, change schedule and times per day, save; toggle the switch off: item disappears from Muhasabah, past marks stay in Report.
- Add a good deed with an end date and the Qada toggle; delete via the item sheet (confirm dialog) and check it leaves the list.
- Arabic field types right-to-left; date rows open the Android date picker.

## Requests (to other agents)
_(to: <agent> — what you need and why)_

## Waiting on
