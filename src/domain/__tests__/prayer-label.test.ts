import { prayerLabelKey } from '../prayer-label';

describe('prayerLabelKey', () => {
  it("names Friday's Dhuhr Jumu'ah", () => {
    expect(prayerLabelKey('dhuhr', '2026-12-11')).toBe('jumuah'); // Friday
    expect(prayerLabelKey('dhuhr', '2026-12-12')).toBe('dhuhr');
    expect(prayerLabelKey('asr', '2026-12-11')).toBe('asr');
    expect(prayerLabelKey('dhuhr')).toBe('dhuhr');
  });
});
