import type { Settings } from './types';

export function formatTime(hour: number, minute: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const mm = String(minute).padStart(2, '0');
  return `${h12}:${mm} ${hour < 12 ? 'AM' : 'PM'}`;
}

export const LOCK_AFTER: Settings['lockAfterMs'][] = [0, 60000, 300000];
export const THEMES: Settings['theme'][] = ['dark', 'light', 'system'];
export const ARABIC_SIZES: Settings['arabicSize'][] = ['normal', 'large'];
export const WEEK_STARTS: Settings['weekStartsOn'][] = [6, 0, 1];
export const HIJRI_OFFSETS: Settings['hijriOffset'][] = [-2, -1, 0, 1, 2];

export function offsetLabelKey(o: number): string {
  return o === 0 ? 'settings.hijriNone' : o > 0 ? 'settings.hijriPlus' : 'settings.hijriMinus';
}
