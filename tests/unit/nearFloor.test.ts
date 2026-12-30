import { describe, expect, it } from 'vitest';

import type { Bounds } from '../../src/scenes/carnival/behaviours';
import { NEAR_FLOOR_SHARE } from '../../src/scenes/carnival/nearfloor/nearFloor.data';
import { nearFloorFor, raiseFloor } from '../../src/scenes/carnival/nearfloor/nearFloorRules';
import { lanesOf } from '../../src/scenes/carnival/waves/crowdRules';
import { spawnMotion, stepMotion } from '../../src/scenes/carnival/behaviours';

import type { Lawn } from '../../src/scenes/carnival/depthfire/depthFireRules';
import { setFloorLawn } from '../../src/scenes/carnival/nearfloor/nearFloorRules';

const lawn: Lawn = { nearY: 640, footY: 52 };
const b: Bounds = { left: 0, right: 414, top: 70, bottom: 540 };

describe('the near floor', () => {
  it('is half way up by default and off with ?nearfloor=0 where test links work', () => {
    expect(nearFloorFor('', false)).toBe(NEAR_FLOOR_SHARE);
    expect(nearFloorFor('?nearfloor=0', true)).toBe(0);
    expect(nearFloorFor('?nearfloor=0', false)).toBe(NEAR_FLOOR_SHARE);
    expect(nearFloorFor('', true, false)).toBe(0);
  });
  it('lifts the lanes by half their depth and keeps the old edge for those that fly up', () => {
    const l = raiseFloor(b, 0.5, lawn);
    expect(l.bottom).toBeCloseTo((lawn.nearY + lawn.footY) / 2);
    expect(l.enter).toBe(b.bottom);
    expect(raiseFloor(b, 0, lawn)).toBe(b);
    expect(raiseFloor(b, 0.5, null)).toBe(b);
  });
  it('lanes are lifted to half way up the lawn once a lawn is set, and left alone with none', () => {
    setFloorLawn(() => lawn);
    expect(lanesOf(b, true).bottom).toBeCloseTo(346);
    setFloorLawn(null);
    expect(lanesOf(b, true).bottom).toBe(b.bottom);
  });
  it('no walker, bouncer or drifter ever settles below the floor', () => {
    setFloorLawn(() => lawn);
    const lanes = lanesOf(b, true);
    setFloorLawn(null);
    for (const beh of ['bounce', 'drift', 'sway', 'zigzag', 'dash'] as const) {
      for (let seed = 1; seed < 6; seed++) {
        let k = seed;
        const rng = () => (k = (k * 16807) % 2147483647) / 2147483647;
        const size = 60;
        const m = spawnMotion(beh, size, 120, lanes, rng);
        let worst = -Infinity;
        for (let i = 0; i < 600; i++) {
          stepMotion(beh, m, 1 / 60, lanes, 120, size);
          if (m.entered || m.age > 3) worst = Math.max(worst, m.y);
        }
        if (worst > lanes.bottom + 6)
          throw new Error(`${beh} reached ${worst} past ${lanes.bottom}`);
      }
    }
  });
});
