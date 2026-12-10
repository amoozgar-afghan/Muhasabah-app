import { formatHijri, toHijri } from '../hijri';

describe('hijri', () => {
  const cases: [string, number, number, string][] = [
    ['2026-02-18', 1, 1447, 'Ramadan'],
    ['2026-03-20', 1, 1447, 'Shawwal'],
    ['2026-12-10', 29, 1448, 'Jumada al-Akhirah'],
    ['2026-12-11', 1, 1448, 'Rajab'],
    ['2024-01-01', 19, 1445, 'Jumada al-Akhirah'],
  ];
  it.each(cases)('%s', (k, day, year, monthName) => {
    const h = toHijri(k);
    expect(h.day).toBe(day);
    expect(h.year).toBe(year);
    expect(h.monthName).toBe(monthName);
  });
  it('offset shifts the day first', () => {
    const h = toHijri('2026-12-10', 1);
    expect(h.day).toBe(1);
    expect(h.monthName).toBe('Rajab');
    expect(formatHijri(toHijri('2026-12-10'))).toBe('29 Jumada al-Akhirah 1448');
  });
});
