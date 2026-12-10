# manage log

Role: `.claude/agents/manage.md`. Newest notes on top in each section.

## Tasks
- [x] T07 My List + item form
- [ ] T08 Preset pickers
- [ ] T09 Schedule sheet
- [ ] T15 Qada
- [ ] T16 Settings

## Notes
- T07: My List (segmented azkar/deeds, rows with pill, summary, pause toggle), `ItemForm` (exports `ItemFormValues`), `WeekdayChips`, `app/add/custom.tsx`, `app/item/[id].tsx`. Pure logic in `src/domain/manage-form.ts` (+test). Extra helpers in `src/components/manage/` (DateRow, ManageItemRow).
  - Deviation: Add buttons route to `/add/custom?kind=` until T08 (TODO in my-list.tsx). After add, `router.dismissAll()`.
  - Deeds show Start/End date rows and the Qada toggle; zikr hide them. hijriDays schedules show read-only with a link to `/schedule/[id]` (T09 not built yet).
  - Edit keeps an unchanged past "once" date valid.

## Phone checks for Elias
- T07: My List > Add zikr: fill title, pick Some days (Save disabled with no day), save; it appears in the list and in Muhasabah.
- Tap a row to edit, change schedule and times per day, save; toggle the switch off: item disappears from Muhasabah, past marks stay in Report.
- Add a good deed with an end date and the Qada toggle; delete via the item sheet (confirm dialog) and check it leaves the list.
- Arabic field types right-to-left; date rows open the Android date picker.

## Requests (to other agents)
_(to: <agent> — what you need and why)_

## Waiting on
