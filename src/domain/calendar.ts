// Calendars the person can read dates in (Settings > Calendar). Data is always stored as
// Gregorian `DateKey`s; this module only changes how a day is named and how a "month" is cut.
import { format } from 'date-fns';
import { addDays, fromKey } from './dates';
import { toHijri } from './hijri';
import type { CalendarKind, DateKey } from './types';

export const CALENDARS: CalendarKind[] = ['gregorian', 'hijri', 'shamsi'];

/** Solar Hijri month names as used in Afghanistan (Hamal = Farvardin, ...). */
export const SHAMSI_MONTHS: readonly string[] = [
  'Hamal',
  'Sawr',
  'Jawza',
  'Saratan',
  'Asad',
  'Sunbula',
  'Mizan',
  'Aqrab',
  'Qaws',
  'Jadi',
  'Dalw',
  'Hut',
];

export interface CalDate {
  year: number;
  month: number; // 1-12
  day: number;
  monthName: string;
}

// ---- Solar Hijri (Jalali) conversion, after the jalaali-js algorithm (MIT) ----
const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
const div = (a: number, b: number) => ~~(a / b);
const mod = (a: number, b: number) => a - ~~(a / b) * b;

function jalCal(jy: number): { leap: number; march: number } {
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jump = 0;
  for (let i = 1; i < BREAKS.length; i++) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, march };
}

function g2d(gy: number, gm: number, gd: number): number {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

export function toShamsi(k: DateKey): CalDate {
  const g = fromKey(k);
  const gy = g.getFullYear();
  const jdn = g2d(gy, g.getMonth() + 1, g.getDate());
  let jy = gy - 621;
  const r = jalCal(jy);
  const first = g2d(gy, 3, r.march);
  let k2 = jdn - first;
  let jm: number;
  let jd: number;
  if (k2 >= 0) {
    if (k2 <= 185) {
      jm = 1 + div(k2, 31);
      jd = mod(k2, 31) + 1;
      return { year: jy, month: jm, day: jd, monthName: SHAMSI_MONTHS[jm - 1] };
    }
    k2 -= 186;
  } else {
    jy -= 1;
    k2 += 179;
    if (r.leap === 1) k2 += 1;
  }
  jm = 7 + div(k2, 30);
  jd = mod(k2, 30) + 1;
  return { year: jy, month: jm, day: jd, monthName: SHAMSI_MONTHS[jm - 1] };
}

// ---- One API for all three calendars ----

export function calDate(k: DateKey, cal: CalendarKind, hijriOffset = 0): CalDate {
  if (cal === 'hijri') return toHijri(k, hijriOffset);
  if (cal === 'shamsi') return toShamsi(k);
  const d = fromKey(k);
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), monthName: format(d, 'MMMM') };
}

export interface CalOpts {
  calendar: CalendarKind;
  hijriOffset: number;
}

const suffix = (cal: CalendarKind) => (cal === 'hijri' ? ' AH' : cal === 'shamsi' ? ' SH' : '');

/** Day of month in the chosen calendar (the big number in the date strip). */
export function calDayNumber(k: DateKey, o: CalOpts): number {
  return calDate(k, o.calendar, o.hijriOffset).day;
}

/** "Thursday, 20 Jumada al-Akhirah" */
export function calFormatDay(k: DateKey, o: CalOpts): string {
  const c = calDate(k, o.calendar, o.hijriOffset);
  return `${format(fromKey(k), 'EEEE')}, ${c.day} ${c.monthName}`;
}

/** "Thu 20 Jumada al-Akhirah" */
export function calFormatShort(k: DateKey, o: CalOpts): string {
  const c = calDate(k, o.calendar, o.hijriOffset);
  return `${format(fromKey(k), 'EEE')} ${c.day} ${shortMonth(c.monthName, o.calendar)}`;
}

/** "20 Jumada al-Akhirah 1448 AH" */
export function calFormatFull(k: DateKey, o: CalOpts): string {
  const c = calDate(k, o.calendar, o.hijriOffset);
  return `${c.day} ${c.monthName} ${c.year}${suffix(o.calendar)}`;
}

export function calFormatMonth(k: DateKey, o: CalOpts): string {
  const c = calDate(k, o.calendar, o.hijriOffset);
  return `${c.monthName} ${c.year}${suffix(o.calendar)}`;
}

export function calFormatRange(from: DateKey, to: DateKey, o: CalOpts): string {
  const a = calDate(from, o.calendar, o.hijriOffset);
  const b = calDate(to, o.calendar, o.hijriOffset);
  const wa = format(fromKey(from), 'EEE');
  const wb = format(fromKey(to), 'EEE');
  const mb = shortMonth(b.monthName, o.calendar);
  if (a.year === b.year && a.month === b.month) return `${wa} ${a.day} – ${wb} ${b.day} ${mb}`;
  return `${wa} ${a.day} ${shortMonth(a.monthName, o.calendar)} – ${wb} ${b.day} ${mb}`;
}

/** Gregorian months shorten to 3 letters; Hijri and Shamsi names stay whole (they don't abbreviate well). */
function shortMonth(name: string, cal: CalendarKind): string {
  return cal === 'gregorian' ? name.slice(0, 3) : name;
}

/** First and last day of the month that contains `k`, in the chosen calendar. */
export function calMonthRange(k: DateKey, o: CalOpts): { from: DateKey; to: DateKey } {
  const c = calDate(k, o.calendar, o.hijriOffset);
  const from = addDays(k, -(c.day - 1));
  // Months are 29-31 days: find the next day 1 after the 28th.
  let to = addDays(from, 27);
  while (calDate(addDays(to, 1), o.calendar, o.hijriOffset).day !== 1) to = addDays(to, 1);
  return { from, to };
}
