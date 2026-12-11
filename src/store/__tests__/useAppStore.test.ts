import { initialPersisted, useAppStore } from '../useAppStore';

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

describe('store', () => {
  it('setPrayer guards dates, sets and clears', () => {
    st().setPrayer('2026-12-03', 'fajr', 'masjid'); // today-7
    st().setPrayer('2026-12-11', 'fajr', 'masjid'); // today+1
    expect(st().prayers).toEqual({});
    st().setPrayer('2026-12-04', 'fajr', 'masjid'); // today-6
    st().setPrayer(TODAY, 'isha', 'alone');
    expect(st().prayers['2026-12-04']).toEqual({ fajr: 'masjid' });
    expect(st().prayers[TODAY]).toEqual({ isha: 'alone' });
    expect(st().lastSavedAt).not.toBeNull();
    st().setPrayer(TODAY, 'isha', null);
    expect(st().prayers[TODAY]).toBeUndefined();
  });

  it('addPreset twice returns null; deleted preset can be re-added', () => {
    const id = st().addPreset('morning-azkar');
    expect(id).toBeTruthy();
    expect(st().addPreset('morning-azkar')).toBeNull();
    expect(st().addPreset('nope')).toBeNull();
    st().deleteItem(id!);
    expect(st().items[id!].deletedAt).toBeDefined();
    expect(st().addPreset('morning-azkar')).toBeTruthy();
  });

  it('togglePlan accepts today+1, rejects today+2 and obligatory items', () => {
    const extra = st().addPreset('tahajjud')!;
    const ob = st().addPreset('ayat-kursi-salah')!;
    st().togglePlan('2026-12-11', extra);
    expect(st().plans['2026-12-11']).toEqual([extra]);
    st().togglePlan('2026-12-12', extra);
    st().togglePlan('2026-12-11', ob);
    expect(Object.keys(st().plans)).toEqual(['2026-12-11']);
    st().togglePlan('2026-12-11', extra);
    expect(st().plans).toEqual({});
    st().togglePlan('2026-12-04', extra); // today-6: out of plan window
    expect(st().plans).toEqual({});
    st().togglePlan('2026-12-05', extra); // today-5
    expect(st().plans['2026-12-05']).toEqual([extra]);
  });

  it('tapItem cycles 0..timesPerDay..0 and ignores not-due / out of range', () => {
    const id = st().addPreset('ayat-kursi-salah')!; // x5
    for (let i = 1; i <= 5; i++) {
      st().tapItem(TODAY, id);
      expect(st().itemLogs[TODAY][id]).toBe(i);
    }
    st().tapItem(TODAY, id);
    expect(st().itemLogs[TODAY]).toBeUndefined();
    st().tapItem('2026-12-03', id);
    st().tapItem('2026-12-11', id);
    expect(st().itemLogs).toEqual({});
    const fri = st().addPreset('kahf')!; // Fridays only; today is Thursday
    st().tapItem(TODAY, fri);
    expect(st().itemLogs).toEqual({});
    st().setItemCount(TODAY, id, 99);
    expect(st().itemLogs[TODAY][id]).toBe(5);
  });

  it('flexible item done elsewhere in the period is not tappable', () => {
    const id = st().addPreset('charity')!;
    st().updateItem(id, { startDate: '2026-12-01' });
    st().tapItem('2026-12-08', id);
    st().tapItem(TODAY, id);
    expect(st().itemLogs[TODAY]).toBeUndefined();
    st().tapItem('2026-12-08', id); // back to 0
    expect(st().itemLogs).toEqual({});
  });

  it('updateItem sets qadaSince when allowQada turns on', () => {
    const id = st().addPreset('tahajjud')!;
    expect(st().items[id].qadaSince).toBeUndefined();
    st().updateItem(id, { allowQada: true });
    expect(st().items[id].qadaSince).toBe(TODAY);
    st().setItemActive(id, false);
    expect(st().items[id].active).toBe(false);
  });

  it('qada made up / undo / base', () => {
    st().qadaMadeUp('fajr'); // owed 0: no-op
    expect(st().qada.prayerMadeUp.fajr).toBe(0);
    st().qadaAddBase('fajr', 3);
    st().qadaMadeUp('fajr');
    st().qadaMadeUp('fajr');
    expect(st().qada.prayerMadeUp.fajr).toBe(2);
    expect(st().qada.log).toHaveLength(2);
    st().qadaUndo('fajr');
    expect(st().qada.prayerMadeUp.fajr).toBe(1);
    expect(st().qada.log).toHaveLength(1);
    st().qadaUndo('fajr');
    st().qadaUndo('fajr');
    expect(st().qada.prayerMadeUp.fajr).toBe(0);
    st().qadaAddBase('fajr', -99);
    expect(st().qada.prayerBase.fajr).toBe(0);
    const fast = st().addPreset('fasting')!;
    st().qadaAddBase(fast, 6);
    st().qadaMadeUp(fast);
    expect(st().qada.itemMadeUp[fast]).toBe(1);
  });

  it('completeOnboarding creates items in pick order and trims name', () => {
    st().completeOnboarding({ name: '  Elias ', presetIds: ['quran', 'morning-azkar', 'quran'], reminderTime: { hour: 20, minute: 15 } });
    const items = Object.values(st().items).sort((a, b) => a.order - b.order);
    expect(items.map((i) => i.presetId)).toEqual(['quran', 'morning-azkar']);
    expect(st().profile.name).toBe('Elias');
    expect(st().settings.reminderTime).toEqual({ hour: 20, minute: 15 });
    expect(st().onboarded).toBe(true);
  });

  it('exportData, resetAll, loadDemoData', () => {
    st().setPrayer(TODAY, 'fajr', 'alone');
    const json = JSON.parse(st().exportData());
    expect(json.app).toBe('muhasabah');
    expect(json.prayers[TODAY].fajr).toBe('alone');
    expect(json.hasHydrated).toBeUndefined();
    st().loadDemoData();
    expect(st().onboarded).toBe(true);
    st().resetAll();
    expect(st().onboarded).toBe(false);
    expect(st().prayers).toEqual({});
    expect(st().settings).toEqual(initialPersisted().settings);
  });
});

describe('per-day list', () => {
  it('setItemOnDays hides an item on one day and tapItem follows it; resetDays restores it', () => {
    const id = st().addPreset('morning-azkar')!;
    st().setItemOnDays(id, [TODAY], false);
    expect(st().dayOverrides[TODAY]).toEqual({ remove: [id] });
    st().tapItem(TODAY, id);
    expect(st().itemLogs[TODAY]).toBeUndefined();
    st().resetDays([TODAY]);
    expect(st().dayOverrides).toEqual({});
    st().tapItem(TODAY, id);
    expect(st().itemLogs[TODAY]?.[id]).toBe(1);
  });

  it('tapItem works on a past day for an item added today', () => {
    const id = st().addPreset('morning-azkar')!;
    st().tapItem('2026-12-08', id);
    expect(st().itemLogs['2026-12-08']?.[id]).toBe(1);
  });
});

describe('journey start date', () => {
  it('onboarding starts the journey today; earlier days go back at most 6', () => {
    expect(st().startDate).toBeUndefined();
    st().completeOnboarding({ presetIds: [], reminderTime: { hour: 21, minute: 0 } });
    expect(st().startDate).toBe(TODAY);
    expect(st().addEarlierDay()).toBe('2026-12-09');
    for (let i = 0; i < 5; i++) st().addEarlierDay();
    expect(st().startDate).toBe('2026-12-04');
    expect(st().addEarlierDay()).toBeNull();
    st().resetAll();
    expect(st().startDate).toBeUndefined();
  });

  it('demo data starts 27 days back', () => {
    st().loadDemoData();
    expect(st().startDate).toBe('2026-11-13');
  });
});
