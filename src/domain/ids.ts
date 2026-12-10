import type { ItemId } from './types';

export function newId(): ItemId {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
