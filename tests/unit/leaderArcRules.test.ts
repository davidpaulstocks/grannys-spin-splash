import { describe, expect, it } from 'vitest';

import {
  arcSpot,
  beatPhaseOf,
  cageBoxOf,
  colourActs,
  crossedStep,
  inside,
  isBigPadlock,
  landingPoint,
  nextSoak,
  shouldRattleLocked,
  soakZone,
  sparkOrigin,
  standPointOf,
} from '../../src/scenes/restore/leader/leaderArcRules';
import { LEADER_CAGE } from '../../src/scenes/restore/leader/leader.data';

const SIDEWAYS = { centreX: 640, bottom: 720, portrait: false };
const UPRIGHT = { centreX: 640, bottom: 1000, portrait: true };

describe('the cage stands where a child can see it', () => {
  it('is at least 170 px tall, left of centre, on the ground line', () => {
    for (const v of [SIDEWAYS, UPRIGHT]) {
      const spot = arcSpot(v);
      expect(spot.cageHeight).toBeGreaterThanOrEqual(170);
      expect(spot.x).toBeLessThan(v.centreX);
      expect(spot.footY).toBeLessThanOrEqual(v.bottom - 24);
    }
  });

  it('keeps the bottom 40 px clear upright', () => {
    expect(arcSpot(UPRIGHT).footY).toBeLessThanOrEqual(UPRIGHT.bottom - 40);
  });

  it('puts the stand beside the cage, clear of its box', () => {
    const spot = arcSpot(SIDEWAYS);
    const box = cageBoxOf(spot);
    expect(standPointOf(spot).x).toBeGreaterThan(box.x + box.width);
    expect(standPointOf(spot).y).toBe(spot.footY);
    expect(LEADER_CAGE.height).toBeGreaterThanOrEqual(170);
  });

  it('lands the leap on the ground line, left of the middle', () => {
    const spot = arcSpot(SIDEWAYS);
    const at = landingPoint(SIDEWAYS, spot);
    expect(at.y).toBe(spot.footY);
    expect(at.x).toBeLessThan(640);
    expect(at.x).toBeGreaterThan(spot.x);
  });
});

describe('water on the cage', () => {
  const box = cageBoxOf(arcSpot(SIDEWAYS));
  it('counts a little beyond the bars, not far away', () => {
    const zone = soakZone(box, 1.15);
    expect(zone.width).toBeCloseTo(box.width * 1.15);
    expect(inside(zone, { x: box.x - 4, y: box.y + 10 })).toBe(true);
    expect(inside(zone, { x: box.x - 100, y: box.y + 10 })).toBe(false);
  });

  it('fills in LEADER_SOAK_S seconds of water and never past one', () => {
    expect(nextSoak(0, 2, 4)).toBeCloseTo(0.5);
    expect(nextSoak(0.9, 9, 4)).toBe(1);
    expect(nextSoak(0.5, -3, 4)).toBe(0.5);
  });

  it('only rattles a locked cage, and not twice in a row', () => {
    expect(shouldRattleLocked('caged', 1000, 0, 900)).toBe(true);
    expect(shouldRattleLocked('caged', 1000, 500, 900)).toBe(false);
    expect(shouldRattleLocked('open', 5000, 0, 900)).toBe(false);
  });
});

describe('the leader gains colour with the padlocks, then with the water', () => {
  it('is one act per padlock for the first two and holds at two on the third', () => {
    expect(colourActs(0, 0)).toBe(0);
    expect(colourActs(1, 0)).toBe(1);
    expect(colourActs(2, 0)).toBe(2);
    expect(colourActs(3, 0)).toBe(2);
  });

  it('rises through the last act as the water soaks it, in steps, reaching three', () => {
    expect(colourActs(3, 0.55)).toBeCloseTo(2.5);
    expect(colourActs(3, 1)).toBeCloseTo(3);
    let last = 2;
    for (let s = 0; s <= 1; s += 0.01) {
      const a = colourActs(3, s);
      expect(a).toBeGreaterThanOrEqual(last - 1e-9);
      last = a;
    }
  });

  it('notices a new tenth', () => {
    expect(crossedStep(0.05, 0.12)).toBe(true);
    expect(crossedStep(0.11, 0.13)).toBe(false);
  });
});

describe('the padlock beat and the beat of the music', () => {
  it('makes only the third padlock big', () => {
    expect([0, 1, 2].map(isBigPadlock)).toEqual([false, false, true]);
  });

  it('starts the spark at the musician, else above the cage', () => {
    const spot = arcSpot(SIDEWAYS);
    expect(sparkOrigin({ x: 5, y: 6 }, spot)).toEqual({ x: 5, y: 6 });
    expect(sparkOrigin(null, spot).y).toBeLessThan(spot.footY - spot.cageHeight);
  });

  it('follows the music, else a steady fallback in 0 to 1', () => {
    expect(beatPhaseOf(0.4, 123)).toBe(0.4);
    for (const t of [0, 100, 519, 5000, -30]) {
      const p = beatPhaseOf(0, t);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(1);
    }
  });
});
