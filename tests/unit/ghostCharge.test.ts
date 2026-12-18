import { describe, expect, it } from 'vitest';

import {
  addWater,
  aimIsNear,
  chargeShare,
  chargeStep,
  EMPTY_CHARGE,
  isCharged,
  reactionFor,
  shotLands,
  stepCharge,
} from '../../src/scenes/concert/wallBuy/ghostCharge';
import {
  GHOST_BUY_MS,
  GHOST_HIT_PAD,
  GHOST_HOLD_MS,
  GHOST_PARTICLE_MS,
  GHOST_REACH_PAD,
  GHOST_TAP_MS,
} from '../../src/scenes/concert/wallBuy/ghostCharge.data';

const target = { x: 100, y: 100, radius: 60 };

describe('ghost charge', () => {
  it('about half a second of water or two blasts buy the seat', () => {
    expect(GHOST_BUY_MS).toBeLessThanOrEqual(600);
    expect(GHOST_TAP_MS * 2).toBeGreaterThanOrEqual(GHOST_BUY_MS);
    let c = EMPTY_CHARGE;
    for (let i = 0; i < Math.ceil(GHOST_BUY_MS / GHOST_PARTICLE_MS); i++)
      c = addWater(c, GHOST_PARTICLE_MS);
    expect(isCharged(c)).toBe(true);
    expect(isCharged(addWater(addWater(EMPTY_CHARGE, GHOST_TAP_MS), GHOST_TAP_MS))).toBe(true);
  });

  it('is capped, and a single shot does not buy', () => {
    expect(addWater(EMPTY_CHARGE, 99999).ms).toBe(GHOST_BUY_MS);
    expect(isCharged(addWater(EMPTY_CHARGE, GHOST_PARTICLE_MS))).toBe(false);
    expect(chargeShare(addWater(EMPTY_CHARGE, GHOST_BUY_MS / 2))).toBeCloseTo(0.5);
  });

  it('holds for a moment, then drains to empty', () => {
    const c = addWater(EMPTY_CHARGE, 300);
    expect(stepCharge(c, GHOST_HOLD_MS - 10).ms).toBe(300);
    let d = c;
    for (let i = 0; i < 200; i++) d = stepCharge(d, 50);
    expect(d.ms).toBe(0);
    expect(stepCharge(d, 50)).toEqual(EMPTY_CHARGE);
  });

  it('new water restarts the hold', () => {
    const drained = stepCharge(stepCharge(addWater(EMPTY_CHARGE, 300), 400), 100);
    expect(drained.ms).toBeLessThan(300);
    expect(addWater(drained, 60).idleMs).toBe(0);
  });

  it('steps the ring', () => {
    expect(chargeStep(0, 24)).toBe(0);
    expect(chargeStep(0.5, 24)).toBe(12);
    expect(chargeStep(1, 24)).toBe(24);
  });

  it('hits and reach follow the ring', () => {
    expect(shotLands({ x: 100 + 60 + GHOST_HIT_PAD, y: 100 }, target)).toBe(true);
    expect(shotLands({ x: 100 + 61 + GHOST_HIT_PAD, y: 100 }, target)).toBe(false);
    expect(aimIsNear({ x: 100, y: 100 + 60 + GHOST_REACH_PAD }, target)).toBe(true);
    expect(aimIsNear({ x: 100, y: 100 + 61 + GHOST_REACH_PAD }, target)).toBe(false);
  });

  it('short of coins it only reacts', () => {
    expect(reactionFor(false)).toBe('short');
    expect(reactionFor(true)).toBe('charge');
  });
});
