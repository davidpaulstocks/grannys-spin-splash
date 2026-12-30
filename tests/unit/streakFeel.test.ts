import { describe, expect, it } from 'vitest';

import { STAMP } from '../../src/scenes/carnival/hitfeel/streakLook.data';
import { brokenLayers, buzzFor, stampAt } from '../../src/scenes/carnival/hitfeel/streakRules';

const hit = { x: 200, y: 300 };
const to = { x: 500, y: 900 };

describe('the count of a chain', () => {
  it('is stamped within 30 px of the hit and is at the launcher in 300 ms', () => {
    const at = stampAt(0, hit, to);
    expect(Math.hypot((at?.x ?? 0) - hit.x, (at?.y ?? 0) - hit.y)).toBeLessThanOrEqual(30);
    const late = stampAt(299, hit, to);
    expect(Math.hypot((late?.x ?? 0) - to.x, (late?.y ?? 0) - to.y)).toBeLessThan(5);
    expect(stampAt(STAMP.flyMs, hit, to)).toBeNull();
    expect(STAMP.flyMs).toBeLessThanOrEqual(300);
  });

  it('only ever comes nearer the launcher', () => {
    let far = Infinity;
    for (let ms = 0; ms < 300; ms += 10) {
      const at = stampAt(ms, hit, to);
      const d = Math.hypot((at?.x ?? 0) - to.x, (at?.y ?? 0) - to.y);
      expect(d).toBeLessThanOrEqual(far + 1e-6);
      far = d;
    }
  });

  it('buzzes longer with each link, to a limit, and falls when it breaks', () => {
    expect(buzzFor(1)).toBe(0);
    expect(buzzFor(5)).toBeGreaterThan(buzzFor(2));
    expect(buzzFor(50)).toBe(buzzFor(60));
    expect(brokenLayers(5, 6)).toEqual([]);
    expect(brokenLayers(2, 1)).toEqual([]);
    const notes = brokenLayers(5, 4);
    expect(notes[1]?.rate).toBeLessThan(notes[0]?.rate ?? 0);
  });
});
