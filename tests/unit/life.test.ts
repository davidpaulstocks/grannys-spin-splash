import { describe, expect, it } from 'vitest';

import { lifeOn } from '../../src/r3d/look/life/life.data';
import { BITS } from '../../src/r3d/look/life/life.data';
import { atSeen, onLawn } from '../../src/r3d/look/life/lifePlace';
import {
  bloomAt,
  figureEight,
  flap,
  flight,
  hop,
  ringStrength,
  splashPlan,
  stepBird,
  type Bird,
} from '../../src/r3d/look/life/lifeRules';
import { IMPACT_MAX_LIVE } from '../../src/entities/waterParticle/impactPool';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';

describe('life switches', () => {
  it('is on by default and off with ?life=0 in a test-link build only', () => {
    expect(lifeOn('', true, true)).toBe(true);
    expect(lifeOn('?life=0', true, true)).toBe(false);
    expect(lifeOn('?life=0', false, true)).toBe(true);
    expect(lifeOn('', true, false)).toBe(false);
  });
  it('never holds more bits than the 2D impact pool', () => {
    expect(BITS.max).toBeLessThanOrEqual(IMPACT_MAX_LIVE);
    expect(BITS.maxLow).toBeLessThan(BITS.max);
  });
});

describe('splash plan', () => {
  it('grows with the chain and is bigger from five', () => {
    expect(splashPlan(1, false).drops).toBeGreaterThanOrEqual(12);
    expect(splashPlan(5, false).drops).toBe(20);
    expect(splashPlan(5, false).scale).toBeGreaterThan(splashPlan(1, false).scale * 1.3);
    expect(splashPlan(5, false).petals).toBeGreaterThan(splashPlan(1, false).petals);
  });
  it('is lighter on a slow phone', () => {
    expect(splashPlan(8, true).drops).toBeLessThan(splashPlan(1, false).drops);
  });
  it('leaves a ring only for a low hit', () => {
    expect(ringStrength(0, 720)).toBe(1);
    expect(ringStrength(720, 720)).toBe(0);
    expect(ringStrength(60, 720)).toBeGreaterThan(ringStrength(120, 720));
  });
});

describe('drifting', () => {
  it('a figure of eight stays within its reach and is periodic', () => {
    for (let t = 0; t < 40; t += 0.7) {
      const p = figureEight(t, 20, 1, 0.3, 0.2);
      expect(Math.abs(p.x)).toBeLessThanOrEqual(0.3 + 1e-9);
      expect(Math.abs(p.y)).toBeLessThanOrEqual(0.2);
    }
    expect(figureEight(0, 20, 0.4, 1, 1).x).toBeCloseTo(figureEight(20, 20, 0.4, 1, 1).x, 6);
  });
  it('a flap never closes the wings fully', () => {
    for (let t = 0; t < 2; t += 0.05) expect(flap(t, 6)).toBeGreaterThanOrEqual(0.25);
  });
  it('a hop rises and falls', () => {
    expect(hop(-1)).toBe(0);
    expect(hop(0.14)).toBeCloseTo(1, 1);
    expect(hop(0.4)).toBe(0);
  });
  it('a flight goes from the perch to the edge and back', () => {
    expect(flight(0, true).x).toBe(0);
    expect(flight(1, true).x).toBe(1);
    expect(flight(0, false).x).toBe(1);
    expect(flight(1, false).x).toBe(0);
  });
  it('the bloom swells, holds and is gone at the end', () => {
    expect(bloomAt(0, 2.4)).toBe(0);
    expect(bloomAt(0.3, 2.4)).toBe(1);
    expect(bloomAt(2.4, 2.4)).toBe(0);
  });
});

describe('birds', () => {
  const cfg = { fleeS: 1.5, awayS: [4, 6], returnS: 1.3, hopS: [2, 3] } as const;
  it('fly off when scared, stay away, return and perch again', () => {
    const b: Bird = { mode: 'perch', t: 0, hopIn: 2, len: 0, dir: 1 };
    stepBird(b, 0.016, true, cfg, () => 0.5);
    expect(b.mode).toBe('flee');
    stepBird(b, 1.6, false, cfg, () => 0.5);
    expect(b.mode).toBe('away');
    stepBird(b, 6, false, cfg, () => 0.5);
    expect(b.mode).toBe('return');
    stepBird(b, 1.4, false, cfg, () => 0.5);
    expect(b.mode).toBe('perch');
  });
  it('a calm bird stays on its perch', () => {
    const b: Bird = { mode: 'perch', t: 0, hopIn: 2, len: 0, dir: 1 };
    stepBird(b, 1, false, cfg, () => 0.5);
    expect(b.mode).toBe('perch');
  });
});

describe('placing', () => {
  const s = stageFor(414, 896, 1000, 200);
  it('a point behind the plane is drawn at its seen place', () => {
    const p = atSeen(s, 0.5, 0.2, -0.5);
    expect(p.z).toBe(-500);
    expect(p.k).toBeCloseTo(1 / 1.5, 6);
    expect((p.x * p.k) / (s.width / 2)).toBeCloseTo(0.5, 6);
  });
  it('the lawn is the lawn at every depth', () => {
    expect(onLawn(s, 0.3, -0.4).y).toBe(s.floorY);
  });
});
