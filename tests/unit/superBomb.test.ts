import { afterEach, describe, expect, it } from 'vitest';

import { SUPER } from '../../src/scenes/carnival/superbomb/superbomb.data';
import {
  FRESH_SUPER,
  afterSuper,
  isCharged,
  ringFrame,
  stepSuper,
  superPayMul,
} from '../../src/scenes/carnival/superbomb/superRules';
import {
  armed,
  isSuperBolt,
  superBolt,
  superCharge,
  superLanded,
} from '../../src/scenes/carnival/superbomb/superState';
import { forceOneBomb } from '../../src/scenes/carnival/onebomb/onebombRules';

afterEach(() => {
  superCharge.reset();
  forceOneBomb(null);
});

describe('super charge rules', () => {
  it('a flick or a part pull never charges: only a full pull held about a second', () => {
    let s = FRESH_SUPER;
    for (let t = 0; t < 600; t += 16) s = stepSuper(s, false, 16, t);
    expect(s.share).toBe(0);
    for (let t = 0; t < SUPER.holdMs - 50; t += 16) s = stepSuper(s, true, 16, t);
    expect(isCharged(s)).toBe(false);
    for (let t = 0; t < 100; t += 16) s = stepSuper(s, true, 16, t);
    expect(isCharged(s)).toBe(true);
  });

  it('a short dip under full is forgiven, a long one empties it', () => {
    let s = stepSuper(FRESH_SUPER, true, 600, 0);
    const kept = s.share;
    s = stepSuper(s, false, SUPER.graceMs - 20, 700);
    expect(s.share).toBeCloseTo(kept, 5);
    s = stepSuper(s, false, 60, 800);
    expect(s.share).toBe(0);
  });

  it('after a super throw nothing charges until the cooldown is over', () => {
    let s = afterSuper(1000);
    s = stepSuper(s, true, 1000, 1500);
    expect(s.share).toBe(0);
    s = stepSuper(s, true, 500, 1000 + SUPER.cooldownMs + 1);
    expect(s.share).toBeGreaterThan(0);
  });

  it('the pay is raised only while it is up and a moment after, and stays bounded', () => {
    expect(superPayMul(true, 1e9)).toBe(SUPER.payMul);
    expect(superPayMul(false, SUPER.payTailMs - 1)).toBe(SUPER.payMul);
    expect(superPayMul(false, SUPER.payTailMs + 1)).toBe(1);
    expect(SUPER.payMul).toBeLessThanOrEqual(1.5);
  });

  it('the ring has one frame per step', () => {
    expect(ringFrame(0)).toBe(0);
    expect(ringFrame(1)).toBe(SUPER.ringSteps);
    expect(ringFrame(0.5)).toBe(SUPER.ringSteps / 2);
  });
});

describe('super throw', () => {
  const full = (): void => {
    forceOneBomb(true);
    for (let i = 0; i < 140; i++) superCharge.feed(true, 16);
  };

  it('a charged release makes the next bolt bigger with a splash, and only one bolt', () => {
    full();
    expect(superCharge.charged).toBe(true);
    let thrown = 0;
    armed(() => thrown++, 0)();
    const a = { size: 1, splash: 0 };
    superBolt(a, true);
    expect(thrown).toBe(1);
    expect(a.size).toBe(SUPER.sizeMul);
    expect(a.splash).toBe(SUPER.splashPx.upright);
    expect(isSuperBolt(a)).toBe(true);
    const b = { size: 1, splash: 0 };
    superBolt(b, true);
    expect(b.size).toBe(1);
    superLanded(a);
    expect(isSuperBolt(a)).toBe(false);
  });

  it('an uncharged release arms nothing', () => {
    forceOneBomb(true);
    superCharge.feed(true, 300);
    armed(() => undefined, 0)();
    const a = { size: 1, splash: 0 };
    superBolt(a, false);
    expect(a.size).toBe(1);
  });

  it('is off outside the one-bomb Garden', () => {
    forceOneBomb(false);
    for (let i = 0; i < 140; i++) superCharge.feed(true, 16);
    expect(superCharge.charged).toBe(false);
  });

  it('spends the charge on release', () => {
    full();
    expect(superCharge.consume()).toBe(true);
    expect(superCharge.share).toBe(0);
    expect(superCharge.consume()).toBe(false);
  });
});
