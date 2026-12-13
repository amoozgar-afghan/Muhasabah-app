import type { PersistedState } from '../domain/types';
import { initialPersisted } from './defaults';
import { migrate, SCHEMA_VERSION } from './migrations';

export type BackupResult =
  | { ok: true; data: PersistedState; days: number; items: number }
  | { ok: false; error: 'empty' | 'invalid' | 'notMuhasabah' | 'newer' };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Read a backup made by "Export my data". Never throws. */
export function parseBackup(text: string): BackupResult {
  const raw = text.trim();
  if (!raw) return { ok: false, error: 'empty' };
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'invalid' };
  }
  if (!isObj(json)) return { ok: false, error: 'invalid' };
  if (json.app !== 'muhasabah') return { ok: false, error: 'notMuhasabah' };
  const version = typeof json.schemaVersion === 'number' ? json.schemaVersion : 1;
  if (version > SCHEMA_VERSION) return { ok: false, error: 'newer' };
  for (const key of ['items', 'prayers', 'itemLogs'] as const) {
    if (!isObj(json[key])) return { ok: false, error: 'invalid' };
  }
  const { app: _app, exportedAt: _at, sampleBackup: _sb, ...rest } = json;
  const base = initialPersisted();
  const m = migrate(rest, version) as Partial<PersistedState>;
  const data: PersistedState = {
    ...base,
    ...m,
    schemaVersion: 1,
    profile: isObj(m.profile) ? m.profile : base.profile,
    plans: isObj(m.plans) ? m.plans : {},
    dayOverrides: isObj(m.dayOverrides) ? m.dayOverrides : {},
    reflections: isObj(m.reflections) ? (m.reflections as Record<string, string>) : {},
    settings: { ...base.settings, ...(isObj(m.settings) ? m.settings : {}) },
    qada: { ...base.qada, ...(isObj(m.qada) ? m.qada : {}) },
  };
  const days = new Set([...Object.keys(data.prayers), ...Object.keys(data.itemLogs)]).size;
  const items = Object.values(data.items).filter((i) => !i.deletedAt).length;
  return { ok: true, data, days, items };
}
