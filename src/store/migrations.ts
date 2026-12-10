import type { PersistedState } from '../domain/types';

export const SCHEMA_VERSION = 1;

/** Bring persisted data of an older version up to the current one. Only v1 exists so far. */
export function migrate(persisted: unknown, _version: number): PersistedState {
  // Future: if (_version < 2) { ... }
  return persisted as PersistedState;
}
