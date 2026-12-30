import { afterEach, describe, expect, it } from 'vitest';

import { LAST_SHOT } from '../../src/scenes/carnival/hitfeel/miss/miss.data';
import {
  dotsAlong,
  forceMissFeel,
  lineAlpha,
  nearlyHit,
} from '../../src/scenes/carnival/hitfeel/miss/missRules';
import { forceOneBomb } from '../../src/scenes/carnival/onebomb/onebombRules';
import { missEnds } from '../../src/scenes/carnival/onebomb/streak';

const creature = { id: 1, kind: 'target', x: 100, y: 100, r: 30, ref: null };
const pieces = (chain: number) =>
  ({ combo: { chain }, hittables: () => [creature] }) as unknown as Parameters<typeof missEnds>[0];

afterEach(() => {
  forceOneBomb(null);
  forceMissFeel(null);
});

describe('a miss', () => {
  it('near a creature keeps the chain; a clear one costs a step', () => {
    forceOneBomb(true);
    const p = pieces(5);
    const miss = missEnds(p, () => undefined);
    miss(100, 100 + 30 + 60);
    expect(p.combo.chain).toBe(5);
    miss(100, 100 + 30 + 80);
    expect(p.combo.chain).toBe(4);
  });

  it('near a creature costs a step with the switch off', () => {
    forceOneBomb(true);
    forceMissFeel(false);
    const p = pieces(5);
    missEnds(p, () => undefined)(100, 180);
    expect(p.combo.chain).toBe(4);
  });

  it('is near a creature only, not a prop or the cage', () => {
    const cage = { ...creature, kind: 'cage' };
    expect(nearlyHit(100, 160, [cage] as never)).toBeNull();
    expect(nearlyHit(100, 160, [creature] as never)?.id).toBe(1);
  });

  it('leaves nine dots, evenly spaced and shrinking, on the way that was flown', () => {
    const path = Array.from({ length: 40 }, (_, i) => ({ x: 0, y: -i * 12 }));
    const dots = dotsAlong(path);
    expect(dots).toHaveLength(LAST_SHOT.dots);
    const gaps = dots.slice(1).map((d, i) => (dots[i]?.y ?? 0) - d.y);
    for (const g of gaps) expect(g).toBeCloseTo(gaps[0] ?? 0, 4);
    expect(dots[0]?.r).toBeGreaterThan(dots[8]?.r ?? 0);
    expect(dotsAlong([{ x: 0, y: 0 }])).toEqual([]);
  });

  it('shows its line for a second and a half, gone by 1.7 s, and never while the boss winds up', () => {
    expect(lineAlpha(1500, false)).toBe(LAST_SHOT.alpha);
    expect(lineAlpha(1700, false)).toBe(0);
    expect(lineAlpha(100, true)).toBe(0);
  });
});
