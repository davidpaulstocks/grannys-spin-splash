import { describe, expect, it } from 'vitest';

import { CHEST_DASH as D } from '../../src/scenes/carnival/clarity/chestDash.data';
import {
  chestAlpha,
  dashX,
  dashY,
  expired,
  ringAlpha,
  ringRadius,
  timeLeft,
} from '../../src/scenes/carnival/clarity/chestDashRules';
import { crack } from '../../src/scenes/carnival/clarity/propRules';
import { playLineFor } from '../../src/scenes/carnival/playArea';

describe('the dash chest', () => {
  it('opens on one hit, and the old chest still takes three', () => {
    expect(crack(1, 1).open).toBe(true);
    expect(crack(1).open).toBe(false);
    expect(crack(3).open).toBe(true);
  });
  it('crosses the whole view in its time, both ways', () => {
    expect(dashX(0, 0, 400, 90, 1)).toBeLessThan(0);
    expect(dashX(D.lifeMs, 0, 400, 90, 1)).toBeGreaterThan(400);
    expect(dashX(0, 0, 400, 90, -1)).toBeGreaterThan(400);
    expect(dashX(D.lifeMs, 0, 400, 90, -1)).toBeLessThan(0);
  });
  it('counts down: the ring shrinks, flashes at the end and the chest is gone at the last', () => {
    expect(timeLeft(0)).toBe(1);
    expect(timeLeft(D.lifeMs)).toBe(0);
    expect(ringRadius(0)).toBeCloseTo(D.ring.from);
    expect(ringRadius(D.lifeMs)).toBeCloseTo(D.ring.to);
    expect(ringRadius(D.lifeMs / 2)).toBeLessThan(ringRadius(1000));
    expect(ringAlpha(100)).toBe(ringAlpha(2000));
    expect(chestAlpha(D.lifeMs - 10)).toBeLessThan(0.1);
    expect(chestAlpha(1000)).toBe(1);
    expect(expired(D.lifeMs - 1)).toBe(false);
    expect(expired(D.lifeMs)).toBe(true);
  });
  it('travels in the far half of the garden, above the near floor, on every screen shape', () => {
    for (const [h, portrait] of [
      [896, true],
      [1180, true],
      [720, false],
    ] as const) {
      const line = playLineFor(0, h, portrait);
      const top = 70 + (portrait ? 112 : 40);
      const floor = line - (line - top) * 0.5;
      const base = h * (portrait ? D.y.tall : D.y.wide);
      for (let ms = 0; ms < D.lifeMs; ms += 100) {
        expect(dashY(ms, base) + 45).toBeLessThanOrEqual(floor + 1);
      }
    }
  });
});
