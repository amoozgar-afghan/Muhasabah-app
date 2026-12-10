# 05 · Design tokens (Draft 2)

Source: design canvas "Draft 2" — https://claude.ai/artifact/7bewvNEYnRtxyqCTZv7U7Q . Local copies of each screen (HTML markup; inline styles = the spec; they do not render standalone) are in `design/v2/`.

**Never** use `Islamic App design.webp` (a Dribbble shot) as a reference for layout or style. Draft 2 is intentionally our own look.

Implement as `src/theme/tokens.ts` exporting `dark` and `light` palettes with identical keys, plus shared `radius`, `space`, `type`.

## Colors
| Token | Dark (default) | Light (proposal, refine later) | Use |
|---|---|---|---|
| `bg` | `#0E2420` | `#F6F1E6` | screen background (deep pine / parchment) |
| `card` | `#15302B` | `#FFFFFF` | cards |
| `cardInner` | `#0E2420` | `#F1EBDD` | inputs, inner wells, unselected options |
| `archFill` | `#132C27` | `#FBF6EA` | "Plan for tomorrow" arch card |
| `nav` | `#1A3832` | `#FFFFFF` | floating tab bar |
| `line` | `rgba(243,234,214,0.07)` | `rgba(14,36,32,0.08)` | row separators |
| `border` | `rgba(243,234,214,0.10)` | `rgba(14,36,32,0.12)` | card/nav borders |
| `text` | `#F3EEE3` | `#13241F` | primary text (ivory) |
| `muted` | `#A8BDB4` | `#5E7169` | secondary text |
| `navIdle` | `#9DB5AC` | `#7A8C85` | inactive tab |
| `brass` | `#E2B66B` | `#B8862F` | accent, selected, CTA |
| `brassHi` | `#F2CF94` | `#9C7020` | pressed/hover accent |
| `onBrass` | `#2B1E08` | `#FFFFFF` | text/icons on brass |
| `arabic` | `#E9CF9C` | `#7A5A1C` | Arabic text |
| `masjid` | `#3FCB8E` | `#1F9D67` | prayed in masjid / success / saved |
| `alone` | `#5BA8F0` | `#2F7BC4` | prayed alone |
| `missed` | `#EE6A5F` | `#D2473B` | missed |
| `extraTag` | `#8CC4F5` | `#2F7BC4` | EXTRA pill text (border = alone @60%) |
| `empty` | `#2F514A` | `#D9D2C2` | empty dots, off toggles |
| `emptyCell` | `#2A4A43` | `#E6DFCF` | empty grid cell |
| `uncheck` | `#5F7F76` | `#9AA9A3` | unchecked circle border |
| `qadaTrack` | `#3A2A27` | `#F2D9D5` | remaining part of qada bars |
| `popover` | `#F3EEE3` | `#13241F` | prayer status popover bg |

Status colors always come with an icon too (masjid = mosque arch, alone = person, missed = ×) so color is never the only signal.

## Typography
| Role | Font | Size / weight |
|---|---|---|
| Screen title | Marcellus | 30, regular |
| Card title | Marcellus | 18–21 |
| Big number (streak, totals) | Marcellus | 44–56 |
| Body | Plus Jakarta Sans | 14 / 600–700 for row titles |
| Small / meta | Plus Jakarta Sans | 11–12.5 / 600–700, `muted` |
| Tag (OBLIGATORY/EXTRA/PLANNED) | Plus Jakarta Sans | 10 / 800, letterSpacing 0.5, uppercase |
| Arabic | Amiri | 16 (normal) / 20 (large setting), `arabic` color, `writingDirection: 'rtl'` |

Load: `PlusJakartaSans_400Regular, _600SemiBold, _700Bold, _800ExtraBold`, `Marcellus_400Regular`, `Amiri_400Regular, Amiri_700Bold`.

## Radius & spacing
- `radius`: card 24, sheet 28, popover 18, option 13, input 14, pill 999, nav 26.
- Date chip / arch tab: `borderTopLeftRadius 24, borderTopRightRadius 24, borderBottom* 12` (mihrab shape).
- Arch card (Plan for tomorrow, Onboarding header): top radius ~120 horizontally/70 vertically — RN has no elliptical radius, so draw the arch outline with an SVG path behind the card, or approximate with `borderTopLeftRadius/RightRadius: 90`.
- `space`: 4, 8, 12, 16, 20, 24, 32. Screen padding horizontal 20, top = safe area + 10, bottom = 120 (room for floating nav).
- Card padding 16–18; row min height 44–62; row separator `line` 1px.

## Motifs
- **8-point star (khatam)**: SVG polygon in a 24×24 viewBox:
  `12,0.5 15.37,3.87 20.13,3.87 20.13,8.63 23.5,12 20.13,15.37 20.13,20.13 15.37,20.13 12,23.5 8.63,20.13 3.87,20.13 3.87,15.37 0.5,12 3.87,8.63 3.87,3.87 8.63,3.87`
  Uses: unmarked prayer (dashed brass outline), center nav button (filled brass 64px), day-complete dot (9px), streak nights (filled brass), step dots for times-per-day (11px, brass = done, `empty` = not).
- **Background watermark**: 3 nested stars (scale 1, .72, .44) + small circle, stroke brass 0.15, opacity 0.07, 340px, top-right, `pointerEvents="none"`.
- **Floating nav**: absolute, left/right 14, bottom 18 (+ safe area), height 70, radius 26, `nav` bg, border, shadow. 5 items; center item is a 64px brass star lifted −30 with a crescent icon, label "Muhasabah". Active tab: brass label + 4px brass dot under it.

## Components (build once in `src/components`)
`Star`, `StarWatermark`, `Card`, `ArchCard`, `Pill` (tag variants), `Toggle` (track 46×26, green when on), `Segmented` (underline style like Obligatory|Extra, and pill style like Week|Month|Custom), `DateStrip`, `PrayerStar`, `StatusPopover`, `CheckCircle` (28px), `StepDots`, `ProgressRing`, `Bar`, `SavedPill`, `Sheet`, `ScreenHeader`, `Text` variants (`Title`, `CardTitle`, `Body`, `Meta`, `Tag`, `Arabic`).

## Icons
Simple stroke icons (1.9–2.2 stroke, round caps) as inline `react-native-svg` components in `src/components/icons.tsx`: home, report (3 bars), crescent, qada (rotate-ccw), list, gear, check, x, mosque arch, person, plus, search, chevron. Paths are in the `design/v2/*.html` files — copy them.
