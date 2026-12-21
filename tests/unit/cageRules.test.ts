import { describe, expect, it } from 'vitest';

import {
  CAGE_ASPECT,
  CAGE_FIT,
  CAGE_HEIGHT,
  LEAP_APEX_PX,
  PADLOCK_X_SHARES,
  arcPoint,
  cageSize,
  creatureFeet,
  creatureFitHeight,
  hopFree,
  CAGE_JOY_HOP_TOTAL_MS,
  leapPoint,
  padlockForAct,
  padlockSpot,
  sparkPoint,
} from '../../src/scenes/show/cageRules';

describe('which padlock goes with which act', () => {
  it('is the same number, left to right, like the stars', () => {
    expect(padlockForAct(0)).toBe(0);
    expect(padlockForAct(1)).toBe(1);
    expect(padlockForAct(2)).toBe(2);
    expect(padlockForAct(7)).toBe(2);
    expect(padlockForAct(-1)).toBe(0);
  });

  it('hangs the three side by side, left to right, on the cage', () => {
    const spots = [0, 1, 2].map((i) => padlockSpot(i, 100, 120));
    expect(spots[0]?.x).toBeLessThan(spots[1]?.x ?? 0);
    expect(spots[1]?.x).toBeLessThan(spots[2]?.x ?? 0);
    expect(PADLOCK_X_SHARES).toHaveLength(3);
    for (const spot of spots) {
      expect(Math.abs(spot.x)).toBeLessThan(50);
      expect(spot.y).toBeLessThan(0);
      expect(spot.y).toBeGreaterThan(-120);
    }
  });
});

describe('the cage and its creature', () => {
  it('is as tall as the room allows, up to its height, and keeps its shape', () => {
    expect(cageSize(400, 100).height).toBe(CAGE_HEIGHT);
    expect(cageSize(130, 100).height).toBe(130);
    expect(cageSize(50, 100).height).toBe(100);
    const size = cageSize(150, 100);
    expect(size.width / size.height).toBeCloseTo(CAGE_ASPECT);
  });

  it('fits the creature inside its box, by whichever side limits it', () => {
    expect(creatureFitHeight(100, 126, 0.5)).toBeCloseTo(CAGE_FIT.innerHeight * 126);
    expect(creatureFitHeight(100, 126, 2)).toBeCloseTo((CAGE_FIT.innerWidth * 100) / 2);
  });

  it('puts the feet where the fit says, on the cage floor', () => {
    const feet = creatureFeet(300, 600, 100, 126);
    expect(feet.x).toBe(300);
    expect(feet.y).toBeCloseTo(600 - (1 - CAGE_FIT.feetY) * 126);
  });
});

describe('the flights', () => {
  const a = { x: 0, y: 0 };
  const b = { x: 200, y: 100 };

  it('start and end where they should', () => {
    expect(arcPoint(a, b, 80, 0)).toEqual(a);
    const end = arcPoint(a, b, 80, 1);
    expect(end.x).toBeCloseTo(b.x);
    expect(end.y).toBeCloseTo(b.y);
    expect(sparkPoint(a, b, 0)).toEqual(a);
  });

  it('bows up by the lift at the middle', () => {
    const mid = arcPoint(a, b, 80, 0.5);
    expect(mid.y).toBeCloseTo(50 - 80);
  });

  it('leaps in a big arc over the straight line', () => {
    const mid = leapPoint(a, { x: 200, y: 0 }, 0.5);
    expect(mid.y).toBeCloseTo(-LEAP_APEX_PX);
    expect(mid.x).toBeCloseTo(100);
  });
});

describe('joy hops', () => {
  it('do not stack: a second hop waits for the first to land', () => {
    const busyUntil = 1000 + CAGE_JOY_HOP_TOTAL_MS;
    expect(hopFree(1000, 0)).toBe(true);
    expect(hopFree(1100, busyUntil)).toBe(false);
    expect(hopFree(busyUntil, busyUntil)).toBe(true);
  });
});
