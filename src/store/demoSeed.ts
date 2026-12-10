import type { DateKey, PersistedState } from '../domain/types';
import { initialPersisted } from './defaults';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** T17 fills this in. Stub: an onboarded, empty state. */
export function buildDemoState(_today: DateKey): PersistedState {
  return { ...initialPersisted(), onboarded: true };
}
