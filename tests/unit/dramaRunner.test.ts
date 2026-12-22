import { describe, expect, it } from 'vitest';

import { CAGING, DRAMA_CAST, FREEING } from '../../src/scenes/carnival/rig/drama.data';
import {
  advance,
  createRunner,
  isDone,
  scriptLength,
} from '../../src/scenes/carnival/rig/scriptRunner';
import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';

describe('drama script runner', () => {
  it('fires rows in order exactly once', () => {
    const r = createRunner(CAGING);
    const seen: string[] = [];
    for (let i = 0; i < 400; i++) for (const row of advance(r, 16)) seen.push(row.action);
    expect(seen).toHaveLength(CAGING.length);
    expect(seen[0]).toBe('silhouette');
    expect(isDone(r)).toBe(true);
  });
  it('does not fire future rows', () => {
    const r = createRunner(FREEING);
    expect(advance(r, 100).map((x) => x.action)).toEqual(['lock']);
    expect(isDone(r)).toBe(false);
  });
  it('freeing ends with fireworks and has three locks', () => {
    expect(FREEING.filter((x) => x.action === 'lock')).toHaveLength(3);
    expect(FREEING.at(-1)?.action).toBe('fireworks');
    expect(scriptLength(CAGING)).toBeGreaterThan(2400);
  });
  it('every cast row names a real boss', () => {
    for (const c of DRAMA_CAST)
      expect(TARGET_DEFS.some((d) => d.id === c.bossDef && d.boss)).toBe(true);
  });
});
