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

describe('custom library', () => {
  const { customLibrary } = jest.requireActual('../manage-presets') as typeof import('../manage-presets');
  const { makeItem } = jest.requireActual('../testUtils') as typeof import('../testUtils');
  it('keeps own items for re-use, one per title, and knows which are on the list', () => {
    const items = {
      a: makeItem({ id: 'a', title: 'My dua', createdAt: 1, deletedAt: 5 }),
      b: makeItem({ id: 'b', title: 'my dua', createdAt: 2 }),
      c: makeItem({ id: 'c', title: 'Old one', createdAt: 3, deletedAt: 9 }),
      p: makeItem({ id: 'p', title: 'Preset', presetId: 'quran', createdAt: 4 }),
      d: makeItem({ id: 'd', kind: 'deed', title: 'Deed', createdAt: 5 }),
    };
    const lib = customLibrary(items, 'zikr');
    expect(lib.map((x) => [x.item.id, x.added])).toEqual([
      ['c', false],
      ['b', true],
    ]);
  });
});
