import { describe, expect, it } from 'vitest';

import {
  HEAR_FAR_PX,
  HEAR_NEAR_PX,
  LIGHT_CHARGE,
  LOCKED_QUIETNESS,
  PROMISE_FULLNESS,
  bandPlan,
  chooseBand,
  distanceGain,
  seatCharges,
  type Audible,
} from '../../src/scenes/map/mapMusic';
import { resolveScore } from '../../src/audio/scores';
import { TIER_FULL_PART } from '../../src/audio/orchestra/conductorTuning';

const state = (stars: number, open = true, firstLocked = false, lineup = 12) => ({
  stars,
  open,
  firstLocked,
  lineup,
});

describe('which band, how many musicians', () => {
  it('plays the whole line-up at three stars', () => {
    expect(bandPlan(state(3))).toMatchObject({ seats: 12, charge: 1, fullness: 1, resolved: true });
  });

  it('plays two thirds of it at two stars and the first four at one', () => {
    expect(bandPlan(state(2))?.seats).toBe(8);
    expect(bandPlan(state(1))?.seats).toBe(4);
    expect(bandPlan(state(1, true, false, 3))?.seats).toBe(3);
  });

  it('gives the next place a muffled promise: two musicians, light tier, filter nearly shut, unresolved', () => {
    const plan = bandPlan(state(0));
    expect(plan).toMatchObject({
      seats: 2,
      fullness: PROMISE_FULLNESS,
      resolved: false,
      quietness: 1,
    });
    expect(plan?.charge).toBe(LIGHT_CHARGE);
    expect(LIGHT_CHARGE).toBeLessThan(TIER_FULL_PART);
    expect(PROMISE_FULLNESS).toBeCloseTo(0.15);
  });

  it('gives the first locked place the same, quieter, and the places beyond it nothing', () => {
    const locked = bandPlan(state(0, false, true));
    expect(locked?.seats).toBe(2);
    expect(locked?.quietness).toBe(LOCKED_QUIETNESS);
    expect(bandPlan(state(0, false, false))).toBeNull();
  });

  it('fills the line-up with the first seats only', () => {
    const plan = bandPlan(state(1, true, false, 6));
    expect(plan && seatCharges(plan, 6)).toEqual([1, 1, 1, 1, 0, 0]);
    const promise = bandPlan(state(0, true, false, 6));
    expect(promise && seatCharges(promise, 6)).toEqual([LIGHT_CHARGE, LIGHT_CHARGE, 0, 0, 0, 0]);
  });

  it('knows each world has a line-up to draw seats from', () => {
    for (const id of ['garden', 'kitchen', 'space']) {
      expect(resolveScore(id).lineup.length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('how loud', () => {
  it('is silent at 420 px, full at 140 px and linear between', () => {
    expect(distanceGain(HEAR_FAR_PX)).toBe(0);
    expect(distanceGain(HEAR_FAR_PX + 100)).toBe(0);
    expect(distanceGain(HEAR_NEAR_PX)).toBe(1);
    expect(distanceGain(0)).toBe(1);
    expect(distanceGain((HEAR_FAR_PX + HEAR_NEAR_PX) / 2)).toBeCloseTo(0.5);
  });
});

describe('one band at a time', () => {
  const whole = bandPlan(state(3)) as NonNullable<ReturnType<typeof bandPlan>>;
  const quiet = bandPlan(state(0, false, true)) as NonNullable<ReturnType<typeof bandPlan>>;
  const places: Audible[] = [
    { id: 'a', x: 0, y: 0, plan: whole },
    { id: 'b', x: 500, y: 0, plan: whole },
    { id: 'c', x: 1200, y: 0, plan: quiet },
  ];

  it('picks the nearest place within earshot', () => {
    expect(chooseBand({ x: 100, y: 0 }, places)?.id).toBe('a');
    expect(chooseBand({ x: 400, y: 0 }, places)?.id).toBe('b');
  });

  it('hears nothing beyond earshot', () => {
    expect(chooseBand({ x: 800, y: 600 }, places)).toBeNull();
    expect(chooseBand({ x: 250, y: 1000 }, places)).toBeNull();
  });

  it('plays the nearer band louder and the locked one quieter', () => {
    const near = chooseBand({ x: 100, y: 0 }, places)?.level ?? 0;
    const far = chooseBand({ x: 300, y: 0 }, places)?.level ?? 0;
    expect(near).toBe(1);
    expect(far).toBeLessThan(near);
    expect(chooseBand({ x: 1200, y: 0 }, places)?.level).toBeCloseTo(LOCKED_QUIETNESS);
  });
});
