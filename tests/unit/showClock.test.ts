import { describe, expect, it } from 'vitest';

import {
  ACT_TIME_S,
  TIME_BONUS_TICKS_PER_S,
  EASED_TIME_SCALE,
  ENCORE_TIME_S,
  FIRST_SHOW_TIME_SCALE,
  actLimitMs,
  encoreTimeMs,
  isUrgent,
  clockFloorMs,
  urgencyPhase,
  waitingAtFloor,
  waterShare,
  secondsShown,
  stepClock,
  timeBonus,
  timeScaleFor,
  timedOut,
} from '../../src/scenes/show/showClock';

describe('the act clock limits', () => {
  it('gives each act its own limit, at least 30 seconds', () => {
    for (const s of ACT_TIME_S) expect(s).toBeGreaterThanOrEqual(30);
    expect(actLimitMs(0, 1)).toBe(ACT_TIME_S[0] * 1000);
    expect(actLimitMs(2, 1)).toBe(ACT_TIME_S[2] * 1000);
  });

  it('is longer in a first show and after drying out twice, and the first show wins', () => {
    expect(timeScaleFor(false, false)).toBe(1);
    expect(timeScaleFor(true, false)).toBe(FIRST_SHOW_TIME_SCALE);
    expect(timeScaleFor(false, true)).toBe(EASED_TIME_SCALE);
    expect(timeScaleFor(true, true)).toBe(FIRST_SHOW_TIME_SCALE);
    expect(actLimitMs(0, FIRST_SHOW_TIME_SCALE)).toBe((ACT_TIME_S[0] ?? 0) * 1.5 * 1000);
    expect(actLimitMs(1, EASED_TIME_SCALE)).toBe(Math.round((ACT_TIME_S[1] ?? 0) * 1.25 * 1000));
  });

  it('clamps an act outside the three', () => {
    expect(actLimitMs(9, 1)).toBe(actLimitMs(2, 1));
    expect(actLimitMs(-1, 1)).toBe(actLimitMs(0, 1));
  });
});

describe('the dial', () => {
  it('shows whole seconds rounded up, 0 only at the end', () => {
    expect(secondsShown(40000)).toBe(40);
    expect(secondsShown(4001)).toBe(5);
    expect(secondsShown(1)).toBe(1);
    expect(secondsShown(0)).toBe(0);
  });

  it('turns urgent in the last 5 seconds only', () => {
    expect(isUrgent(5000)).toBe(true);
    expect(isUrgent(5001)).toBe(false);
    expect(isUrgent(0)).toBe(false);
  });

  it('gives the water bar as the share of time left', () => {
    expect(waterShare(20000, 40000)).toBe(0.5);
    expect(waterShare(-5, 40000)).toBe(0);
    expect(waterShare(Infinity, Infinity)).toBe(1);
  });

  it('pulses once a second in the last five, from the start of each second', () => {
    expect(urgencyPhase(6000)).toBe(-1);
    expect(urgencyPhase(5000)).toBeCloseTo(0);
    expect(urgencyPhase(4500)).toBeCloseTo(0.5);
    expect(urgencyPhase(4001)).toBeCloseTo(0.999, 2);
    expect(urgencyPhase(3999)).toBeCloseTo(0.001, 2);
    expect(urgencyPhase(0)).toBe(-1);
  });
});

describe('the clock running', () => {
  it('counts down and stops at zero, which is a time-out', () => {
    expect(stepClock(1000, 16)).toBe(984);
    expect(stepClock(10, 16)).toBe(0);
    expect(stepClock(1000, 16)).toBeLessThan(1000);
    expect(timedOut(0)).toBe(true);
    expect(timedOut(1)).toBe(false);
  });

  it("waits at the first show's floor in acts 1 and 2 instead of running out", () => {
    const limit = actLimitMs(0, FIRST_SHOW_TIME_SCALE);
    const floor = clockFloorMs(true, 0, limit);
    expect(floor).toBe(Math.round(0.15 * limit));
    expect(clockFloorMs(true, 2, limit)).toBe(0);
    expect(clockFloorMs(false, 0, limit)).toBe(0);
    let left = limit;
    for (let i = 0; i < 100000; i++) left = stepClock(left, 16, floor);
    expect(left).toBe(floor);
    expect(timedOut(left)).toBe(false);
    expect(waitingAtFloor(left, floor)).toBe(true);
    expect(waitingAtFloor(left, 0)).toBe(false);
  });

  it('pays each whole second left, as a share of a tick of the full band (no groove)', () => {
    expect(timeBonus(10999, 5, 4, 1)).toBe(Math.round(10 * TIME_BONUS_TICKS_PER_S * 5 * 4));
    expect(timeBonus(10999, 5, 4, 3)).toBe(Math.round(10 * TIME_BONUS_TICKS_PER_S * 5 * 4 * 3));
    expect(timeBonus(900, 5, 4, 1)).toBe(0);
    expect(timeBonus(-5, 5, 4, 1)).toBe(0);
  });

  it('gives an Encore at least ENCORE_TIME_S', () => {
    expect(encoreTimeMs(0)).toBe(ENCORE_TIME_S * 1000);
    expect(encoreTimeMs(30000)).toBe(30000);
  });
});
