import { addDays, todayKey } from '../../domain/dates';
import { parseBackup } from '../backup';
import { initialPersisted, useAppStore } from '../useAppStore';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeAll(() => {
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  jest.setSystemTime(new Date(2026, 11, 13, 20, 0, 0));
});
afterAll(() => jest.useRealTimers());

const reset = () => useAppStore.getState().resetAll();

describe('sample data', () => {
  beforeEach(reset);

  it('keeps own data aside and brings it back on remove', () => {
    const s = useAppStore.getState();
    s.completeOnboarding({ name: 'Amina', presetIds: ['quran'], reminderTime: { hour: 21, minute: 0 } });
    useAppStore.getState().setPrayer(todayKey(), 'fajr', 'masjid');
    useAppStore.getState().updateSettings({ theme: 'light' });
    const ownItems = Object.keys(useAppStore.getState().items);

    useAppStore.getState().loadSampleData();
    let st = useAppStore.getState();
    expect(st.sampleBackup).toBeDefined();
    expect(Object.keys(st.items).length).toBeGreaterThan(5);
    expect(st.profile.name).toBe('Amina');
    expect(st.settings.theme).toBe('light');
    expect(Object.keys(st.reflections).length).toBeGreaterThan(0);

    useAppStore.getState().removeSampleData();
    st = useAppStore.getState();
    expect(st.sampleBackup).toBeUndefined();
    expect(Object.keys(st.items)).toEqual(ownItems);
    expect(st.prayers[todayKey()]).toEqual({ fajr: 'masjid' });
    expect(st.reflections).toEqual({});
    expect(st.onboarded).toBe(true);
  });

  it('from a fresh install: sample data onboards, remove goes back to not onboarded', () => {
    useAppStore.getState().loadSampleData();
    expect(useAppStore.getState().onboarded).toBe(true);
    expect(useAppStore.getState().guide).toBe('pending');
    expect(useAppStore.getState().setupPending).toBeUndefined();
    useAppStore.getState().removeSampleData();
    const st = useAppStore.getState();
    expect(st.onboarded).toBe(false);
    expect(st.startDate).toBeUndefined();
    expect(st.items).toEqual({});
  });

  it('export leaves the snapshot out', () => {
    useAppStore.getState().loadSampleData();
    const out = JSON.parse(useAppStore.getState().exportData());
    expect(out.sampleBackup).toBeUndefined();
    expect(out.app).toBe('muhasabah');
  });
});

describe('reflections', () => {
  beforeEach(reset);

  it('saves, trims to removal, and refuses days outside the 7-day window', () => {
    const today = todayKey();
    useAppStore.getState().setReflection(today, 'Prayed Fajr on time');
    expect(useAppStore.getState().reflections[today]).toBe('Prayed Fajr on time');
    useAppStore.getState().setReflection(today, '   ');
    expect(useAppStore.getState().reflections[today]).toBeUndefined();
    useAppStore.getState().setReflection(addDays(today, -10), 'old');
    expect(useAppStore.getState().reflections[addDays(today, -10)]).toBeUndefined();
  });
});

describe('backup restore', () => {
  beforeEach(reset);

  it('round-trips an export', () => {
    useAppStore.getState().loadDemoData();
    useAppStore.getState().setReflection(todayKey(), 'note');
    const json = useAppStore.getState().exportData();
    const before = useAppStore.getState();
    const items = before.items;
    reset();
    const r = parseBackup(json);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.items).toBeGreaterThan(0);
    useAppStore.getState().importData(r.data);
    const st = useAppStore.getState();
    expect(st.items).toEqual(items);
    expect(st.reflections[todayKey()]).toBe('note');
    expect(st.onboarded).toBe(true);
  });

  it('rejects junk', () => {
    expect(parseBackup('')).toEqual({ ok: false, error: 'empty' });
    expect(parseBackup('{oops')).toEqual({ ok: false, error: 'invalid' });
    expect(parseBackup('{"a":1}')).toEqual({ ok: false, error: 'notMuhasabah' });
    expect(parseBackup(JSON.stringify({ app: 'muhasabah', schemaVersion: 99 }))).toEqual({ ok: false, error: 'newer' });
    expect(parseBackup(JSON.stringify({ app: 'muhasabah', items: [] }))).toEqual({ ok: false, error: 'invalid' });
  });

  it('fills fields missing from older exports', () => {
    const old = { ...initialPersisted(), app: 'muhasabah' } as Record<string, unknown>;
    delete old.reflections;
    delete old.dayOverrides;
    const r = parseBackup(JSON.stringify(old));
    expect(r.ok && r.data.reflections).toEqual({});
    expect(r.ok && r.data.dayOverrides).toEqual({});
  });
});
