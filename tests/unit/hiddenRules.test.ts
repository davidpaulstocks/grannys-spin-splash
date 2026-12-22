import { describe, expect, it } from 'vitest';

import {
  HIDDEN_UNLOCK_MS,
  PATCH_RADIUS_PX,
  STAMP_RADIUS_PX,
} from '../../src/scenes/carnival/hidden/hidden.data';
import {
  crittersFor,
  findable,
  isFound,
  nextShimmer,
  shimmerDue,
  spotsFor,
  WashGrid,
} from '../../src/scenes/carnival/hidden/hiddenRules';

const BOX = { left: 0, right: 1280, top: 70, bottom: 570 };

/** Paint a disc of `radius` around (x, y) fully. */
function paint(g: WashGrid, x: number, y: number, radius: number): void {
  for (let i = 0; i < 3; i++) {
    for (let dx = -radius; dx <= radius; dx += 20)
      for (let dy = -radius; dy <= radius; dy += 20)
        if (Math.hypot(dx, dy) <= radius) g.stamp(x + dx, y + dy, STAMP_RADIUS_PX);
  }
}

describe('wash grid and finding', () => {
  it('finds a critter at 70% painted and not at 40%', () => {
    const g = new WashGrid(BOX);
    const x = 400;
    const y = 300;
    // Paint only the left share of the patch.
    for (let i = 0; i < 3; i++)
      for (let dy = -PATCH_RADIUS_PX; dy <= PATCH_RADIUS_PX; dy += 10)
        g.stamp(x - PATCH_RADIUS_PX * 0.75, y + dy, 24);
    const low = g.paintedShare(x, y, PATCH_RADIUS_PX);
    expect(low).toBeGreaterThan(0.1);
    expect(isFound(0.4)).toBe(false);
    expect(isFound(0.7)).toBe(true);
    paint(g, x, y, PATCH_RADIUS_PX);
    expect(isFound(g.paintedShare(x, y, PATCH_RADIUS_PX))).toBe(true);
  });

  it('a single splash does not find a critter', () => {
    const g = new WashGrid(BOX);
    g.stamp(400, 300, STAMP_RADIUS_PX);
    expect(isFound(g.paintedShare(400, 300, PATCH_RADIUS_PX))).toBe(false);
  });

  it('dries slowly', () => {
    const g = new WashGrid(BOX);
    paint(g, 400, 300, 40);
    expect(g.paintedShare(400, 300, 40)).toBeGreaterThan(0.9);
    g.dry(100);
    expect(g.paintedShare(400, 300, 40)).toBe(0);
  });
});

describe('timing', () => {
  it('nothing is findable or shimmers before 35 s', () => {
    expect(HIDDEN_UNLOCK_MS).toBe(35000);
    expect(findable(34999)).toBe(false);
    expect(findable(35000)).toBe(true);
    expect(shimmerDue(34000, 0, 20000)).toBe(false);
    expect(shimmerDue(35000, 0, 20000)).toBe(true);
    expect(shimmerDue(40000, 35000, 20000)).toBe(false);
  });

  it('the shimmer never names a found spot', () => {
    expect(nextShimmer([true, false, true, false, true], -1)).toBe(1);
    expect(nextShimmer([true, false, true, false, true], 1)).toBe(3);
    expect(nextShimmer([true, false, true, false, true], 3)).toBe(1);
    expect(nextShimmer([true, true, true], 0)).toBe(-1);
  });
});

describe('who hides where', () => {
  it('gives five distinct spots per place, the same every time', () => {
    const a = spotsFor('garden');
    expect(a).toHaveLength(5);
    expect(new Set(a.map((s) => s.join(','))).size).toBe(5);
    expect(spotsFor('garden')).toEqual(a);
    expect(spotsFor('kitchen')).not.toEqual(a);
  });

  it('gives five distinct critters, padding a small cast', () => {
    const ready = ['cat', 'squirrel', 'pigeon', 'parrot', 'monkey', 'crab'];
    const out = crittersFor(['cat', 'crab'], ready);
    expect(out).toHaveLength(5);
    expect(new Set(out).size).toBe(5);
    expect(out.slice(0, 2)).toEqual(['cat', 'crab']);
  });
});
