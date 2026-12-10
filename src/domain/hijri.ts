import { addDays, fromKey } from './dates';
import type { DateKey } from './types';

export const HIJRI_MONTHS: readonly string[] = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qadah",
  'Dhu al-Hijjah',
];

export interface HijriDate {
  year: number;
  month: number;
  day: number;
  monthName: string;
}

const gToJd = (y: number, m: number, d: number) => {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
};
const hToJd = (y: number, m: number, d: number) =>
  d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439.5 - 1;
const jdToHijri = (jd0: number) => {
  const jd = Math.floor(jd0) + 0.5;
  const year = Math.floor((30 * (jd - 1948439.5) + 10646) / 10631);
  const month = Math.min(12, Math.ceil((jd - (29 + hToJd(year, 1, 1))) / 29.5) + 1);
  const day = jd - hToJd(year, month, 1) + 1;
  return { year, month, day };
};

export function toHijri(k: DateKey, offset = 0): HijriDate {
  const d = fromKey(offset ? addDays(k, offset) : k);
  const jd = gToJd(d.getFullYear(), d.getMonth() + 1, d.getDate());
  const h = jdToHijri(jd);
  return { ...h, monthName: HIJRI_MONTHS[h.month - 1] };
}

export function formatHijri(h: HijriDate): string {
  return `${h.day} ${h.monthName} ${h.year}`;
}
