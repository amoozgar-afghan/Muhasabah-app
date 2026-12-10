import { formatTime } from '../manage-settings';

describe('manage-settings', () => {
  it('formats times in 12-hour clock', () => {
    expect(formatTime(21, 30)).toBe('9:30 PM');
    expect(formatTime(0, 5)).toBe('12:05 AM');
    expect(formatTime(12, 0)).toBe('12:00 PM');
    expect(formatTime(23, 0)).toBe('11:00 PM');
  });
});
