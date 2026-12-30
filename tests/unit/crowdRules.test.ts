import { describe, expect, it } from 'vitest';

import { lanesOf, roomFor, topFade } from '../../src/scenes/carnival/waves/crowdRules';

const STAGE = { left: 280, right: 1000, top: 0, bottom: 800 };

describe('room on the stage', () => {
  it('shrinks as creatures come and never goes below nothing', () => {
    const empty = roomFor([], STAGE, true);
    expect(empty).toBeGreaterThanOrEqual(15);
    expect(roomFor([150, 150], STAGE, true)).toBeLessThan(empty - 4);
    expect(roomFor(Array(20).fill(200), STAGE, true)).toBe(0);
  });
  it('counts a big creature as several small ones', () => {
    expect(roomFor([200], STAGE, false)).toBeLessThan(roomFor([100], STAGE, false));
  });
});

describe('the HUD stays clear', () => {
  it('lowers the top of the lanes only', () => {
    const l = lanesOf(STAGE, true);
    expect(l.top).toBeGreaterThan(100);
    expect({ ...l, top: 0, bottom: STAGE.bottom, enter: undefined }).toEqual({
      ...STAGE,
      enter: undefined,
    });
  });
  it('fades what leaves past the top', () => {
    expect(topFade(200, 100, 180)).toBe(1);
    expect(topFade(140, 100, 180)).toBeCloseTo(0.467, 2);
    expect(topFade(60, 100, 180)).toBe(0);
  });
});
