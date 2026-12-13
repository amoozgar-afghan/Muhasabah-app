import { dayOfWeek } from './dates';
import type { DateKey, PrayerName } from './types';

/** i18n key under `prayers.*`: Dhuhr on a Friday is Jumu'ah. */
export function prayerLabelKey(prayer: PrayerName, date?: DateKey): PrayerName | 'jumuah' {
  return prayer === 'dhuhr' && date !== undefined && dayOfWeek(date) === 5 ? 'jumuah' : prayer;
}
