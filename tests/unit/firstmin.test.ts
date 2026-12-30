import { beforeEach, describe, expect, it } from 'vitest';

import { first10Begin, resetFirst10 } from '../../src/scenes/carnival/first10/first10State';
import { FIRSTMIN, FIRSTMIN_ON, PAYOFF_FAST } from '../../src/scenes/carnival/firstmin/firstmin.data';
import { bushCentral, friendlySpot, steady } from '../../src/scenes/carnival/firstmin/firstminRules';
import { nextFriendly, noteFriendly, resetFirstmin } from '../../src/scenes/carnival/firstmin/firstminState';
import { PAYOFF_MS_LIMIT } from './firstminHelpers';

const lanes = { left: 280, right: 1000, top: -237, bottom: 346 };

describe('the first minute', () => {
  beforeEach(() => {
    resetFirst10();
    resetFirstmin();
  });

  it('is on by default', () => {
    expect(FIRSTMIN_ON).toBe(true);
  });

  it('stands friendly creatures in the middle of the allowed zone, never nearer than the floor', () => {
    for (let n = 0; n < FIRSTMIN.friendly.count; n++) {
      for (const r of [0, 0.5, 1]) {
        const p = friendlySpot(lanes, n, r);
        expect(p.x).toBeGreaterThan(lanes.left + (lanes.right - lanes.left) * 0.3);
        expect(p.x).toBeLessThan(lanes.right - (lanes.right - lanes.left) * 0.3);
        expect(p.y).toBeLessThanOrEqual(lanes.bottom);
        expect(p.y).toBeGreaterThan(lanes.top + (lanes.bottom - lanes.top) * 0.5);
      }
    }
  });

  it('only steady paths are placed on a spot', () => {
    expect(steady('sway')).toBe(true);
    expect(steady('arc')).toBe(false);
    expect(steady('rise')).toBe(false);
  });

  it('a bush is central only near the middle', () => {
    expect(bushCentral(640, 280, 1000)).toBe(true);
    expect(bushCentral(381, 280, 1000)).toBe(false);
  });

  it('hands out the friendly slots once, and only while the first-ever opening is live', () => {
    expect(nextFriendly()).toBe(-1);
    first10Begin(() => undefined);
    const got: number[] = [];
    for (let i = 0; i < 6; i++) {
      const n = nextFriendly();
      if (n >= 0) {
        got.push(n);
        noteFriendly();
      }
    }
    expect(got).toEqual([0, 1, 2]);
    expect(nextFriendly()).toBe(-1);
  });

  it('the payoff is a beat of no more than a second and a half and lets wave 2 in at once', () => {
    expect(PAYOFF_FAST.exitToMs).toBeLessThanOrEqual(PAYOFF_MS_LIMIT);
    expect(PAYOFF_FAST.releaseAtMs).toBe(0);
    expect(PAYOFF_FAST.waitLockMaxMs + PAYOFF_FAST.exitToMs).toBeLessThanOrEqual(PAYOFF_MS_LIMIT + 200);
  });
});
