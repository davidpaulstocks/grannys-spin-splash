import { describe, expect, it } from 'vitest';
import { pullLimits } from '../../src/scenes/carnival/controls/pullMap';
import { feelState } from '../../src/scenes/carnival/pullfeel/depthFeelHook';
import { forceSoftPull, softCurve, softFullPx, softLimits, softPower } from '../../src/scenes/carnival/softpull/softpullRules';
import { SOFT_PULL } from '../../src/scenes/carnival/softpull/softpull.data';
import { featureOn } from '../../src/systems/featureSwitch';

const asked = { minPx: 20, fullPx: 492 };

describe('soft pull', () => {
  it('pullLimits gives a finger the comfortable full pull, and the old one when off', () => {
    feelState.on = true;
    forceSoftPull(true);
    const soft = pullLimits(720, 1558, 1, true).fullPx;
    forceSoftPull(false);
    const old = pullLimits(720, 1558, 1, true).fullPx;
    forceSoftPull(null);
    feelState.on = false;
    expect(old).toBeCloseTo(0.36 * 720 * 1.9, 5);
    expect(soft).toBeLessThan(old);
    expect(soft).toBeCloseTo(SOFT_PULL.fullCssPx, 5);
    // a mouse on a wide view never changes
    feelState.on = true;
    expect(pullLimits(1280, 720).fullPx).toBeCloseTo(0.36 * 720, 5);
    feelState.on = false;
  });
  it('caps a finger full pull at the comfortable stroke and never lengthens it', () => {
    expect(softFullPx(492, 20, 0.575)).toBeCloseTo(SOFT_PULL.fullCssPx / 0.575, 5);
    expect(softFullPx(100, 20, 0.575)).toBe(100);
    expect(softFullPx(30, 20, 0.575)).toBe(40);
  });
  it('leaves a mouse and a switched-off finger exactly as they were', () => {
    expect(softLimits(asked, false, true, 0.575)).toBe(asked);
    expect(softLimits(asked, true, false, 0.575)).toBe(asked);
    expect(softCurve(asked, false, true)).toBe(asked);
    expect(softCurve(asked, true, false)).toBe(asked);
  });
  it('a half pull is already a good shot and a full pull is still full', () => {
    expect(softPower(0.5)).toBeGreaterThan(0.6);
    expect(softPower(0.5)).toBeLessThan(0.72);
    expect(softPower(1)).toBe(1);
    expect(softPower(0)).toBe(0);
    for (let s = 0.05; s <= 1; s += 0.05) expect(softPower(s + 0.01)).toBeGreaterThanOrEqual(softPower(s));
  });
  it('sets the curve on a finger', () => {
    expect(softCurve(asked, true, true).curve).toBe(SOFT_PULL.curve);
  });
  it('has a test-link kill switch', () => {
    expect(featureOn('softpull', true, '?softpull=0', true)).toBe(false);
    expect(featureOn('softpull', true, '', true)).toBe(true);
  });
});
