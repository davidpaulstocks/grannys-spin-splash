import { afterEach, describe, expect, it } from 'vitest';

import { COVER_WEAR } from '../../src/r3d/diorama/cover/cover.data';
import * as r from '../../src/r3d/diorama/cover/coverRules';
import {
  CoverState,
  canHide,
  coverBoard,
  wornCovers,
} from '../../src/r3d/diorama/cover/CoverState';
import type { Cover } from '../../src/r3d/diorama/occluderRules';

const bush: Cover = {
  id: 'bush',
  footX: 100,
  footY: 200,
  w: 300,
  h: 160,
  x: 110,
  y: 120,
  rx: 140,
  ry: 70,
};
const last = COVER_WEAR.soaks.length;

describe('how worn a cover is', () => {
  it('loses a part at each count and no more after the last', () => {
    expect(r.stageOf(0)).toBe(0);
    COVER_WEAR.soaks.forEach((n, i) => {
      expect(r.stageOf(n - 1)).toBe(i);
      expect(r.stageOf(n)).toBe(i + 1);
    });
    expect(r.stageOf(99)).toBe(last);
  });
  it('gets smaller at each stage, the bush faster than the tree', () => {
    for (const id of ['bush', 'tree'])
      for (let s = 1; s <= last; s++) expect(r.sizeAt(id, s).h).toBeLessThan(r.sizeAt(id, s - 1).h);
    expect(r.sizeAt('bush', last).h).toBeLessThan(r.sizeAt('tree', last).h);
    // The calm Garden's hedge is a bush.
    expect(r.sizeAt('hedge', 1)).toEqual(r.sizeAt('bush', 1));
  });
  it('shrinks on its own foot', () => {
    const c = r.shrunk(bush, { w: 0.5, h: 0.5 });
    expect([c.footX, c.footY]).toEqual([100, 200]);
    expect([c.x, c.y, c.rx, c.ry]).toEqual([105, 160, 70, 35]);
    expect(r.shrunk(bush, r.WHOLE)).toBe(bush);
  });
});

describe('the running covers', () => {
  afterEach(() => void (coverBoard.state = null));

  it('are left as they are with the feature off', () => {
    const list = [bush];
    expect(wornCovers(list)).toBe(list);
    expect(canHide('bush')).toBe(true);
  });
  it('wear away, stop hiding anyone, and grow back', () => {
    const s = (coverBoard.state = new CoverState());
    const lost = Array.from({ length: COVER_WEAR.soaks.at(-1) ?? 0 }, () => s.soak('bush'));
    expect(lost.filter(Boolean)).toHaveLength(last);
    expect(canHide('bush')).toBe(false);
    expect(canHide('tree')).toBe(true);
    for (let i = 0; i < 100; i++) s.step(16);
    expect(wornCovers([bush])[0]?.h).toBeCloseTo(160 * r.sizeAt('bush', last).h);
    expect(coverBoard.covers).toHaveLength(1);
    expect(s.regrow()).toBe(true);
    expect(canHide('bush')).toBe(true);
    for (let i = 0; i < 300; i++) s.step(16);
    expect(wornCovers([bush])[0]?.h).toBeCloseTo(160);
    expect(s.regrow()).toBe(false);
  });
});
