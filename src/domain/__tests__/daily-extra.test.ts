import { groupExtras } from '../daily-extra';
import { makeItem } from '../testUtils';
import type { DueEntry } from '../types';

const e = (id: string, p: Parameters<typeof makeItem>[0] extends infer T ? Partial<T> : never): DueEntry => ({
  item: makeItem({ id, ...p }),
  status: { kind: 'fixed', done: 0, target: 1 },
});

describe('groupExtras', () => {
  it('groups deeds by group, azkar separately, hides empty groups', () => {
    const g = groupExtras([
      e('a', { kind: 'deed', group: 'night' }),
      e('b', { kind: 'deed', group: 'other' }),
      e('c', { kind: 'deed', group: 'charity' }),
      e('d', { kind: 'zikr' }),
    ]);
    expect(g.map((x) => x.key)).toEqual(['night', 'charity', 'azkar']);
    expect(g[1].entries.map((x) => x.item.id)).toEqual(['b', 'c']);
  });
  it('returns [] for no entries', () => {
    expect(groupExtras([])).toEqual([]);
  });
});
