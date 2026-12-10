# 01 · Product spec — Muhasabah

> حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا
> "Take account of yourselves before you are taken to account."

## One-line pitch
A private, offline self-accountability journal for a Muslim's day: the five prayers (at the masjid, alone, or missed), the azkar and good deeds they chose for themselves, a nightly Muhasabah to review today and plan tomorrow, and a Qada page for what still needs making up.

## Principles (read before building any screen)
1. **Accountability, not gamification.** No tasbih counters, no points, no leaderboards, no social. The only "score" is an honest record. The streak counts *nights you reviewed your day*, not nights you were perfect.
2. **Private by default.** Everything stays on the device. No account, no backend, no analytics. Optional app lock with the phone's own screen lock.
3. **One tap per fact.** Marking a prayer = tap circle, pick 1 of 3. Marking a zikr = tap the row. Everything autosaves. There is no Save button anywhere in Muhasabah.
4. **Forgiving time.** You can fill in the last 7 days (today is the last chip). Missed obligations flow to Qada so they can be made up.
5. **Calm, beautiful, Islamic.** Pine green + brass, 8-point star motif, Arabic in Amiri. Dark first.

## Users
Practising Muslims who want a quiet nightly habit of self-review. Primary demo persona: a young professional who prays most prayers, sometimes misses Fajr, and wants to build tahajjud, Monday/Thursday fasting and daily Quran.

## V1 feature list (hackathon scope)

### A. Five daily prayers (obligatory, always on)
- Each day: Fajr, Dhuhr, Asr, Maghrib, Isha.
- Status per prayer: `masjid` | `alone` | `missed` | unmarked.
- Tap the prayer star → a 3-option popover (Masjid "with jamaah" / Alone "on my own" / Missed "not prayed"). Tapping the selected option again or a "Clear" link unmarks.
- Every `missed` prayer automatically adds one to that prayer's Qada balance.

### B. Azkar (user-made, with presets)
- User picks from a searchable preset list or writes their own (title, optional Arabic text, optional note).
- Each zikr has: **times per day** (1–10, e.g. Ayat al-Kursi 5× after each salah), **which days** (every day or chosen weekdays), and **obligatory vs extra** (where it appears in Muhasabah).
- Tracking = how many of today's times are done (tap row to advance one step; after full, tap resets to 0). This is a *times-per-day* check, NOT a repetition counter (we never count 33 subhanAllahs).
- Can be paused (switch off) without losing history.

### C. Good deeds (user-defined, with presets)
- Presets: Tahajjud, Duha, Fasting, Quran recitation, Surah Al-Kahf (Fri), Charity, Salat al-Tasbih, Da'wa, Tafseer study, Arabic learning, Visiting family/sick. Plus "Write my own".
- Schedule options (same model as azkar, see data model):
  - Every day
  - Specific weekdays (e.g. Mon & Thu fasting; tahajjud Sun/Tue/Thu)
  - Days of the Hijri month (fasting "white days" 13, 14, 15)
  - Once a week, any day (e.g. charity, Salat al-Tasbih weekly)
  - Once a month, any day
  - Once, on a date (e.g. "Visit uncle on 18 Dec")
  - Fasting special: "Every day for a period" = daily with start/end dates
- Optional note/target text (e.g. "2 pages", "20 min").
- Optional `allowQada` (can be made up when missed) — default on for Fasting, Quran, Arabic; configurable in Settings.

### D. Muhasabah (center tab, the heart of the app)
- Date strip: last 7 days, today last and selected by default. Each chip shows a small star filled green if that day's review is complete (all 5 prayers marked).
- Switch: **Obligatory | Extra**.
  - Obligatory: five prayers card + obligatory azkar/deeds due that day.
  - Extra: extra azkar and deeds due that day, grouped (Night prayer & fasting / Quran & learning / Charity & others), items planned yesterday show a "PLANNED" pill. At the bottom: **Plan for tomorrow** (arch card): chips of tomorrow's due extras + any flexible weekly/monthly ones; tap to mark intended.
- "Saved just now" status pill updates on each change.
- Nightly reminder notification deep-links here.

### E. Home (dashboard)
- Greeting + Gregorian & Hijri date; gear icon → Settings.
- Streak card: "N nights of Muhasabah" + last 7 nights as stars; CTA "Begin tonight's Muhasabah".
- Today ring: % done of what's due today (prayers prayed + azkar + deeds), with three bars (Prayers 4/5, Azkar 5/7, Good deeds 4/6).
- This week's prayers: 7×5 dot grid (masjid/alone/missed/empty) + totals.
- Plan vs done: yesterday's plan for today, ticked if done.

### F. Report
- Range picker: Week (with ‹ › arrows) | Month | Custom range (bottom sheet with two date pickers / presets).
- Prayers: total prayed of possible (e.g. 28 of 35), split Masjid/Alone/Missed with % ; grid prayer × day; missed by prayer + link "Make them up in Qada".
- Azkar: per zikr, days fully done / days due, with a mini day strip.
- Good deeds: done / target for the range, with a bar.

### G. Qada
- Top, main: Prayers — total left (big), "X of Y made up", list Fajr..Isha each with remaining count and a "Made up" button (+1 made up). Long-press / small menu to undo.
- Below: Other deeds to make up (only deeds with `allowQada`): each with remaining, progress bar, "Made up" button.
- "Add older missed prayers or fasts" → sheet to add a starting balance (e.g. 30 Fajr from past years, 6 Ramadan fasts from 1447).

### H. My List
- Tabs: Azkar · N | Good deeds · N.
- Rows: name, Arabic, OBLIGATORY/EXTRA tag, schedule summary ("5 times a day · every day"), active switch. Tap → edit sheet. Delete inside edit sheet (with confirm; history remains but hidden).
- "Add zikr" → preset picker (search + category chips: All, Morning & evening, After salah, Before sleep, Anytime) + "Write my own zikr".
- "Add good deed" → preset picker + "Write my own"; choosing Fasting/Tahajjud opens the schedule sheet.

### I. Onboarding (first launch)
- Hadith line, "What will you hold yourself to?", preset cards to toggle (5 prayers always on), nightly reminder time, optional name, CTA "Continue with N picks". Skip possible.

### J. Settings
- Reminders: Nightly Muhasabah on/off, time (default 21:30), "Gentle nudge if I forget" (second reminder 23:00 if today not reviewed — best effort).
- Privacy: **App lock** on/off (see below), "Lock after" (Immediately / 1 min / 5 min).
- Qada: list of deeds with switch "can be made up" (prayers locked on).
- Appearance: Theme (Dark / Light / System), Arabic text size, Week starts on (Sat/Sun/Mon), Hijri date adjustment (−2…+2).
- Data: Export JSON (share sheet), Reset all data (double confirm). Dev only: "Load demo data".

### K. App lock (Elias's requirement)
"Use the phone's screen lock: fingerprint if the phone uses fingerprint, pattern/PIN/password if that's what the phone uses."
- Implemented with `expo-local-authentication`:
  - On enabling: `getEnrolledLevelAsync()`; if `NONE`, show "Set a screen lock on your phone first" and keep it off. Otherwise call `authenticateAsync()` once to confirm, then save `appLock=true`.
  - On cold start and on resume after the "Lock after" grace: show the Lock screen (logo + "Unlock" button) and call `authenticateAsync({ promptMessage: 'Unlock Muhasabah', disableDeviceFallback: false })`. With fallback enabled, the OS shows biometrics if enrolled and lets the user use their PIN/pattern/password; if no biometrics are enrolled but a device credential is, the OS asks for the credential.
  - While the app is in background/inactive and lock is on, cover the content with a plain branded view so the app switcher doesn't show the journal.
- No in-app PIN of our own. Ever.

## Out of scope for V1
Accounts, sync, backend, prayer-time calculation, adhan, Quran text, social/sharing of progress, widgets, Wear OS, multiple languages (but strings are centralised and layout is RTL-ready).

## Demo story (4 min video)
1. Cold open with lock → fingerprint unlock (privacy).
2. Home: 12-night streak, today 72%, week prayer grid.
3. Muhasabah: mark Isha "Masjid", tick azkar, switch to Extra, plan tomorrow (Tahajjud, Fasting Thursday).
4. Backfill yesterday's Fajr as Missed → see it appear in Qada; tap "Made up".
5. Report: week split 19/9/7, month view.
6. My List: add a preset zikr, write own, set fasting to Mon & Thu.
7. Settings: reminder time, qada switches, notification arrives.
