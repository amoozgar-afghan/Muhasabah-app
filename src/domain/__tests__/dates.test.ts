import {
  addDays, dayOfWeek, diffDays, formatDay, formatMonth, formatRange, formatShort, fromKey,
  isEditable, last7, monthRange, rangeKeys, toKey, todayKey, weekRange,
} from '../dates';

describe('dates', () => {
  it('addDays crosses month and year ends', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
  });
  it('toKey/fromKey/todayKey are local', () => {
    expect(toKey(new Date(2026, 11, 10, 23, 59))).toBe('2026-12-10');
    expect(toKey(fromKey('2026-12-10'))).toBe('2026-12-10');
    expect(todayKey(new Date(2026, 0, 2, 0, 5))).toBe('2026-01-02');
  });
  it('diffDays and dayOfWeek', () => {
    expect(diffDays('2026-12-10', '2026-12-04')).toBe(6);
    expect(diffDays('2026-01-01', '2026-12-31')).toBe(-364);
    expect(dayOfWeek('2026-12-10')).toBe(4);
  });
  it('rangeKeys is inclusive and empty when reversed', () => {
    expect(rangeKeys('2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
    expect(rangeKeys('2026-12-10', '2026-12-09')).toEqual([]);
  });
  it('weekRange for each weekStartsOn on Thu 2026-12-10', () => {
    expect(weekRange('2026-12-10', 6)).toEqual({ from: '2026-12-05', to: '2026-12-11' });
    expect(weekRange('2026-12-10', 0)).toEqual({ from: '2026-12-06', to: '2026-12-12' });
    expect(weekRange('2026-12-10', 1)).toEqual({ from: '2026-12-07', to: '2026-12-13' });
  });
  it('monthRange, last7, isEditable', () => {
    expect(monthRange('2026-02-10')).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    expect(last7('2026-12-10')[0]).toBe('2026-12-04');
    expect(last7('2026-12-10')).toHaveLength(7);
    expect(isEditable('2026-12-04', '2026-12-10')).toBe(true);
    expect(isEditable('2026-12-03', '2026-12-10')).toBe(false);
    expect(isEditable('2026-12-11', '2026-12-10')).toBe(false);
  });
  it('formatters', () => {
    expect(formatDay('2026-12-10')).toBe('Thursday, 10 December');
    expect(formatShort('2026-12-10')).toBe('Thu 10 Dec');
    expect(formatRange('2026-12-04', '2026-12-10')).toBe('Fri 4 – Thu 10 Dec');
    expect(formatRange('2026-12-28', '2027-01-03')).toBe('Mon 28 Dec – Sun 3 Jan');
    expect(formatMonth('2026-12-10')).toBe('December 2026');
  });
});
