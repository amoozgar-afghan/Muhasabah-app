import { DEED_PRESETS, ZIKR_PRESETS } from '../presets';
import { filterDeedPresets, filterZikrPresets, needsScheduleSheet, normalizeSearch } from '../manage-presets';

describe('manage-presets', () => {
  it('strips harakat', () => {
    expect(normalizeSearch('الْكُرْسِيِّ')).toBe('الكرسي');
  });
  it('kursi and الكرسي both find Ayat al-Kursi', () => {
    for (const q of ['kursi', 'KURSI', 'الكرسي', 'الْكُرْسِيّ']) {
      const ids = filterZikrPresets(ZIKR_PRESETS, 'all', q).map((p) => p.id);
      expect(ids).toContain('ayat-kursi-salah');
    }
  });
  it('chips filter zikr and deeds', () => {
    const sleep = filterZikrPresets(ZIKR_PRESETS, 'beforeSleep', '');
    expect(sleep.length).toBeGreaterThan(0);
    expect(sleep.every((p) => p.pickerCategory === 'beforeSleep')).toBe(true);
    const night = filterDeedPresets(DEED_PRESETS, 'night', '');
    expect(night.map((p) => p.id)).toEqual(expect.arrayContaining(['fasting', 'tahajjud']));
    const other = filterDeedPresets(DEED_PRESETS, 'charity', '');
    expect(other.map((p) => p.id)).toEqual(expect.arrayContaining(['charity', 'dawa']));
  });
  it('flags fasting and tahajjud', () => {
    expect(needsScheduleSheet('fasting')).toBe(true);
    expect(needsScheduleSheet('quran')).toBe(false);
  });
});
