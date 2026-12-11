import { prayerOwed } from '../../domain/qada';
import { useAppStore } from '../useAppStore';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const TODAY = '2026-12-10';
const st = () => useAppStore.getState();

beforeAll(() => {
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  jest.setSystemTime(new Date(2026, 11, 10, 22, 0, 0));
});
afterAll(() => jest.useRealTimers());
beforeEach(() => st().resetAll());

describe('shared days: add and remove an earlier day', () => {
  it('adds then removes the first day, never past today', () => {
    st().completeOnboarding({ presetIds: [], reminderTime: { hour: 21, minute: 0 } });
    expect(st().startDate).toBe(TODAY);
    expect(st().removeEarliestDay()).toBeNull(); // today itself can't be removed
    st().addEarlierDay();
    st().addEarlierDay();
    expect(st().startDate).toBe('2026-12-08');
    expect(st().removeEarliestDay()).toBe('2026-12-09');
    expect(st().removeEarliestDay()).toBe(TODAY);
    expect(st().removeEarliestDay()).toBeNull();
  });
});

describe('guide before setup', () => {
  it('beginJourney starts today with the guide; setup then only adds picks', () => {
    st().beginJourney();
    expect(st()).toMatchObject({ onboarded: true, setupPending: true, guide: 'pending', startDate: TODAY });
    st().endGuide();
    st().addEarlierDay();
    st().completeOnboarding({ name: 'Elias', presetIds: ['quran'], reminderTime: { hour: 20, minute: 0 } });
    expect(st().setupPending).toBe(false);
    expect(st().guide).toBe('done'); // not offered again
    expect(st().startDate).toBe('2026-12-09'); // kept
    expect(Object.values(st().items).map((i) => i.presetId)).toEqual(['quran']);
    expect(st().profile.name).toBe('Elias');
  });
});

describe('qada edits', () => {
  it('sets, edits and removes older entries', () => {
    st().qadaAddBase('fajr', 10);
    st().qadaSetBase('fajr', 4);
    expect(st().qada.prayerBase.fajr).toBe(4);
    st().qadaSetBase('fajr', 0);
    expect(st().qada.prayerBase.fajr).toBe(0);
    st().qadaSetBase('deed1', 3);
    expect(st().qada.itemBase.deed1).toBe(3);
    st().qadaSetBase('deed1', 0);
    expect(st().qada.itemBase.deed1).toBeUndefined();
  });

  it('undo takes back an accidental make up', () => {
    st().qadaAddBase('asr', 2);
    st().qadaMadeUp('asr');
    expect(prayerOwed(st(), 'asr')).toBe(1);
    st().qadaUndo('asr');
    expect(prayerOwed(st(), 'asr')).toBe(2);
    expect(st().qada.log).toHaveLength(0);
  });

  it('reset clears entries, make-ups and earlier misses; new misses still count', () => {
    st().completeOnboarding({ presetIds: [], reminderTime: { hour: 21, minute: 0 } });
    st().addEarlierDay();
    st().setPrayer('2026-12-09', 'fajr', 'missed');
    st().qadaAddBase('dhuhr', 5);
    st().qadaMadeUp('dhuhr');
    expect(prayerOwed(st(), 'fajr')).toBe(1);
    st().resetQada();
    expect(prayerOwed(st(), 'fajr')).toBe(0);
    expect(prayerOwed(st(), 'dhuhr')).toBe(0);
    expect(st().qada.countFrom).toBe(TODAY);
    st().setPrayer(TODAY, 'isha', 'missed');
    expect(prayerOwed(st(), 'isha')).toBe(1);
  });
});

describe('my list remove / restore', () => {
  it('a removed custom item can be put back with its marks', () => {
    const id = st().addItem({
      kind: 'zikr',
      title: 'My dua',
      category: 'extra',
      group: 'other',
      timesPerDay: 1,
      reps: 100,
      schedule: { type: 'daily' },
      startDate: TODAY,
      active: true,
      allowQada: false,
    });
    st().tapItem(TODAY, id);
    st().deleteItem(id);
    expect(st().items[id].deletedAt).toBeDefined();
    st().restoreItem(id);
    expect(st().items[id].deletedAt).toBeUndefined();
    expect(st().items[id].reps).toBe(100);
    expect(st().itemLogs[TODAY][id]).toBe(1);
  });
});
