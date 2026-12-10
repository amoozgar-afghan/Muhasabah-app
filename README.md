# Muhasabah

> حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا
> "Take account of yourselves before you are taken to account."

A private, offline self-accountability journal for a Muslim's day. Each night you review the five prayers (at the masjid, alone, or missed), the azkar and good deeds you chose to hold yourself to, plan tomorrow, and keep track of what still needs making up (Qada).

It is built as a quiet nightly habit, not a game: no counters, points, badges or leaderboards. The streak counts nights you reviewed your day, not nights you were perfect.

_Status: hackathon build, work in progress. The list below is the V1 scope; see `docs/06-tasks.md` and `docs/progress/` for what is finished._

## V1 features

- **Muhasabah (center tab):** pick a day from the last 7, mark each prayer (masjid, alone, missed), tick today's azkar and deeds, and plan tomorrow. Every tap autosaves; there is no Save button.
- **My List:** your own azkar and good deeds, from presets or written yourself, with flexible schedules (every day, chosen weekdays, Hijri days, weekly, monthly, once on a date).
- **Home:** streak of Muhasabah nights, today's progress, this week's prayers, plan versus done.
- **Report:** week, month or custom range for prayers, azkar and deeds.
- **Qada:** balance of missed prayers and make-up-able deeds, with "Made up" and undo.
- **Nightly reminder:** a local notification at the time you choose; tapping it opens Muhasabah.
- **App lock:** optional, uses your phone's own fingerprint, face or screen lock.
- **Dark first**, light theme available. Arabic in Amiri.

## Screenshots

Captured from the release build and added to `docs/screenshots/`.

| Home | Muhasabah | Report |
| --- | --- | --- |
| _docs/screenshots/home.png (todo)_ | _docs/screenshots/muhasabah.png (todo)_ | _docs/screenshots/report.png (todo)_ |

| Qada | My List | App lock |
| --- | --- | --- |
| _docs/screenshots/qada.png (todo)_ | _docs/screenshots/my-list.png (todo)_ | _docs/screenshots/lock.png (todo)_ |

## Privacy

- No network access, no backend, no accounts, no analytics, no ads.
- Everything is stored on your device only (AsyncStorage). Nothing leaves the phone.
- The app lock relies on the operating system; the app never sees your fingerprint, face or PIN.
- Reminders are local notifications scheduled on the device.

## Tech stack

Expo (SDK 58) and Expo Router, React Native, TypeScript (strict), Zustand with AsyncStorage persistence, date-fns, react-native-svg, `expo-notifications` (local DAILY triggers), `expo-local-authentication`, `expo-haptics`. Business rules live in pure, unit-tested functions in `src/domain/`.

## Run it

Requires Node 20+ and the Expo Go app on an Android phone (same Wi-Fi as the laptop).

```bash
npm ci
npx expo start        # scan the QR code with Expo Go
```

Checks:

```bash
npm run typecheck
npm test
npm run lint
```

Notes for Expo Go: local notifications and the biometric prompt work on Android. Remote push does not (the app does not use it).

## Build the Android APK

Logged in to EAS (`npx eas-cli login`):

```bash
eas build -p android --profile preview
```

The build runs in the cloud and produces an installable `.apk` (profile in `eas.json`). Offline fallback (needs JDK 17 and the Android SDK):

```bash
npx expo prebuild -p android
npx expo run:android --variant release
```

App icons are generated from `assets/source/icon.svg` with `node scripts/make-icons.mjs`.

## Project layout

```
app/            routes (Expo Router)       src/domain/    pure logic + tests
src/components/ shared UI                  src/store/     Zustand store, selectors
src/features/   lock/, reminders/          src/i18n/      all user-facing strings
src/theme/      tokens, ThemeProvider      docs/          specs and agent logs
```
