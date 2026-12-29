import { describe, expect, it } from 'vitest';

import {
  aimReadOn,
  dropDots,
  ringHalf,
  shadowShare,
  skyRange,
} from '../../src/scenes/carnival/aimread/aimReadRules';
import { SKY_FROM } from '../../src/scenes/carnival/depthfire/depthfire.data';

describe('aim read', () => {
  it('switch: data flag and ?aimread=0 in a test build', () => {
    expect(aimReadOn('', true, true)).toBe(true);
    expect(aimReadOn('?aimread=0', true, true)).toBe(false);
    expect(aimReadOn('?aimread=0', false, true)).toBe(true);
    expect(aimReadOn('', true, false)).toBe(false);
  });
  it('off: the old sky rule exactly', () => {
    expect(skyRange(100, 400, 700, SKY_FROM, false)).toBe(700);
    expect(skyRange(100, 400, 700, 0.5, false)).toBe(250);
  });
  it('on: climbs smoothly to the creature and is on it from SKY_FROM', () => {
    expect(skyRange(100, 400, 700, 0, true)).toBe(100);
    expect(skyRange(100, 400, 700, SKY_FROM, true)).toBeCloseTo(700);
    expect(skyRange(100, 400, 700, 1, true)).toBeCloseTo(700);
    let last = -1;
    for (let u = 0; u <= 1; u += 0.05) {
      const r = skyRange(100, 400, 700, u, true);
      expect(r).toBeGreaterThanOrEqual(last);
      last = r;
    }
  });
  it('ring shrinks with depth; lawn mark is a shadow only when on', () => {
    expect(ringHalf(60, 1)).toBeLessThan(ringHalf(60, 0));
    expect(shadowShare(true)).toBeLessThan(1);
    expect(shadowShare(false)).toBe(1);
  });
  it('drop line: none when close, dots from ring to shadow when high', () => {
    expect(dropDots(500, 30, 560, 10, 10)).toHaveLength(0);
    const d = dropDots(100, 30, 600, 10, 10);
    expect(d.length).toBeGreaterThan(5);
    expect(d[0]?.y).toBeCloseTo(130);
    expect(d[d.length - 1]?.y).toBeCloseTo(590);
  });
});
