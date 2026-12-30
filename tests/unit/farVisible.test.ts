import { describe, expect, it } from 'vitest';

import { actorSize } from '../../src/r3d/diorama/dioramaRules';
import { arrival } from '../../src/r3d/stage/dramaRules';
import { ARRIVE } from '../../src/r3d/stage/stage3d.data';
import { FAR_VISIBLE, farVisibleOn } from '../../src/scenes/carnival/farvisible/farVisible.data';
import {
  airGain,
  arrivalRow,
  floorSize,
} from '../../src/scenes/carnival/farvisible/farVisibleRules';

describe('far visibility', () => {
  it('has a kill switch', () => {
    expect(farVisibleOn('', true, true)).toBe(true);
    expect(farVisibleOn('?farvisible=0', true, true)).toBe(false);
    expect(farVisibleOn('?farvisible=0', false, true)).toBe(true);
    expect(farVisibleOn('', true, false)).toBe(false);
  });

  it('an arriving creature is nearly solid at once and fully solid inside 0.4 s', () => {
    const row = ARRIVE.small;
    const solid = (s: number): number => arrival(s, row, ARRIVE.overshoot).solid;
    expect(solid(0)).toBeGreaterThanOrEqual(0.8);
    expect(solid(FAR_VISIBLE.arrive.solidMs / 1000)).toBe(1);
    expect(solid(0.4)).toBe(1);
    // The boss keeps its own slow arrival.
    expect(arrival(0, ARRIVE.boss, ARRIVE.overshoot).solid).toBeCloseTo(ARRIVE.boss.fromSolid, 5);
    expect(arrival(0, ARRIVE.boss, ARRIVE.overshoot).scale).toBeCloseTo(ARRIVE.boss.fromScale, 5);
  });

  it('only ever lifts a row, and leaves a boss alone', () => {
    expect(arrivalRow(ARRIVE.small, false, false)).toBe(ARRIVE.small);
    expect(arrivalRow(ARRIVE.boss, true, true)).toBe(ARRIVE.boss);
    expect(arrivalRow(ARRIVE.small, false, true).fromSolid).toBeGreaterThan(ARRIVE.small.fromSolid);
  });

  it('keeps a far creature at least minSize and never shrinks a near one', () => {
    expect(floorSize(0.72, true)).toBe(FAR_VISIBLE.minSize);
    expect(floorSize(1.1, true)).toBe(1.1);
    expect(floorSize(0.72, false)).toBe(0.72);
    for (let n = 0; n <= 1; n += 0.1)
      expect(actorSize(n)).toBeGreaterThanOrEqual(FAR_VISIBLE.minSize);
  });

  it('thins the light only with the fix on', () => {
    expect(airGain(false)).toEqual({ beam: 1, mist: 1 });
    expect(airGain(true).beam).toBeLessThan(1);
    expect(airGain(true).mist).toBeLessThan(airGain(true).beam);
  });
});
