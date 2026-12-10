import { DEED_PRESETS, ONBOARDING_PICKS, ZIKR_PRESETS, presetById, presetToItem } from '../presets';
import { newId } from '../ids';

describe('presets', () => {
  it('has all rows and unique ids', () => {
    expect(ZIKR_PRESETS).toHaveLength(17);
    expect(DEED_PRESETS).toHaveLength(14);
    const ids = [...ZIKR_PRESETS, ...DEED_PRESETS].map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('onboarding picks reference existing presets', () => {
    for (const pick of ONBOARDING_PICKS) for (const id of pick.presetIds) expect(presetById(id)).toBeDefined();
    expect(ONBOARDING_PICKS).toHaveLength(8);
  });
  it('presetToItem sets startDate and qadaSince', () => {
    const fast = presetToItem(presetById('fasting')!, '2026-12-10', 3, 'x', 99);
    expect(fast).toMatchObject({ startDate: '2026-12-10', qadaSince: '2026-12-10', allowQada: true, order: 3, presetId: 'fasting' });
    expect(presetToItem(presetById('charity')!, '2026-12-10', 0, 'y', 1).qadaSince).toBeUndefined();
    expect(presetById('ayat-kursi-salah')).toMatchObject({ timesPerDay: 5, category: 'obligatory' });
  });
  it('newId is unique-ish', () => {
    expect(newId()).not.toBe(newId());
  });
});
