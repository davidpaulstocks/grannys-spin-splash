import { describe, expect, it } from 'vitest';
import { DEEP, deepGardenOn } from '../../src/r3d/diorama/deepGarden.data';
import { deepenPlaces } from '../../src/r3d/diorama/deepGardenRules';
import { lawnShares } from '../../src/r3d/diorama/lawnShares';
import { FLOOR, TALL, WIDE } from '../../src/r3d/diorama/diorama.data';
import { seenAt } from '../../src/r3d/diorama/dioramaRules';
import type { Place } from '../../src/r3d/diorama/diorama.data';

describe('the deep Garden switch', () => {
  it('is on, and off with ?deepgarden=0 in a test build only', () => {
    expect(deepGardenOn('', true, true)).toBe(true);
    expect(deepGardenOn('?deepgarden=0', true, true)).toBe(false);
    expect(deepGardenOn('?deepgarden=0', false, true)).toBe(true);
    expect(deepGardenOn('', true, false)).toBe(false);
  });
});

describe('pushing the flats back', () => {
  const base: Place[] = [
    { part: 'bush', x: 0.8, z: -1, h: 0.5 },
    { part: 'blades', x: -0.8, z: 0.5, h: 0.3 },
  ];
  it('moves what is behind the plane back, keeping its seen size and side, and leaves the foreground', () => {
    const out = deepenPlaces(base, false);
    expect(out[0]).toMatchObject({ x: 0.8, h: 0.5, z: -1 * DEEP.propZ });
    expect(out[1]).toMatchObject({ z: 0.5 });
  });
  it('adds the foot-of-screen tufts, nearer than the plane and dropped on a slow device', () => {
    const out = deepenPlaces(base, true);
    expect(out.length).toBe(base.length + DEEP.tufts.length);
    for (const t of out.slice(base.length)) {
      expect(t.z).toBeGreaterThan(0);
      expect(t.extra).toBe(true);
    }
  });
  it('is what the stage reads', () => {
    for (const p of [...TALL, ...WIDE]) expect(p.z).toBeLessThan(1);
    expect(Math.min(...WIDE.map((p) => p.z))).toBeLessThanOrEqual(-1.9);
  });
});

describe('the lawn read from the stage', () => {
  const cases: [number, number][] = [
    [1280, 720],
    [720, 1557],
    [886, 1280],
  ];
  it('puts the fence foot on the lawn, the strike above it, both inside the view', () => {
    for (const [w, h] of cases) {
      const play = h * (h > w ? 0.6 : 0.68);
      const l = lawnShares(w, h, 0, play);
      expect(l.foot).toBeGreaterThan(0.05);
      expect(l.foot).toBeLessThan(play / h);
      expect(l.strike).toBeLessThan(l.foot);
      expect(l.strike).toBeGreaterThan(-0.1);
    }
  });
  it('is deeper (the foot higher on the screen) the further the fence stands', () => {
    const near = lawnShares(1280, 720, 0, 489.6, -0.7);
    const far = lawnShares(1280, 720, 0, 489.6, FLOOR.fence.wide);
    expect(far.foot).toBeLessThan(near.foot);
    expect(seenAt(FLOOR.fence.wide)).toBeLessThan(seenAt(-0.7));
  });
});
