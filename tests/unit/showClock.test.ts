import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { rampFor } from '../../src/scenes/show/journeyRamp';
import {
  SHOW_TIME_S,
  showSeconds,
  showLimitMs,
  URGENT_SECONDS,
  TIME_BONUS_TICKS_PER_S,
  EASED_TIME_SCALE,
  ENCORE_TIME_S,
  FIRST_SHOW_TIME_SCALE,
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

describe('the show clock limit', () => {
  it('is 110 s at the plain pace, shorter where the star fills fast and longer where it fills slowly', () => {
    expect(showSeconds(1)).toBe(SHOW_TIME_S);
    expect(showSeconds(rampFor(MAP_PLACES[0]?.id ?? '').fill)).toBe(85);
    expect(showSeconds(rampFor(MAP_PLACES[3]?.id ?? '').fill)).toBe(105);
    expect(showSeconds(rampFor(MAP_PLACES[MAP_PLACES.length - 1]?.id ?? '').fill)).toBe(135);
  });

  it('is rounded to the nearest 5 seconds and falls back to plain for a bad fill', () => {
    for (const place of MAP_PLACES) expect(showSeconds(rampFor(place.id).fill) % 5).toBe(0);
    expect(showSeconds(0)).toBe(SHOW_TIME_S);
    expect(showSeconds(Number.NaN)).toBe(SHOW_TIME_S);
  });

  it('is longer in a first show and after drying out twice, and the first show wins', () => {
    expect(timeScaleFor(false, false)).toBe(1);
    expect(timeScaleFor(true, false)).toBe(FIRST_SHOW_TIME_SCALE);
    expect(timeScaleFor(false, true)).toBe(EASED_TIME_SCALE);
    expect(timeScaleFor(true, true)).toBe(FIRST_SHOW_TIME_SCALE);
    expect(showLimitMs(1.7, FIRST_SHOW_TIME_SCALE)).toBe(85 * 1.5 * 1000);
    expect(showLimitMs(1.7, EASED_TIME_SCALE)).toBe(Math.round(85 * 1.25 * 1000));
  });

  it('gives the last ten seconds as urgent', () => {
    expect(URGENT_SECONDS).toBe(10);
  });
});

describe('the dial', () => {
  it('shows whole seconds rounded up, 0 only at the end', () => {
    expect(secondsShown(40000)).toBe(40);
    expect(secondsShown(4001)).toBe(5);
    expect(secondsShown(1)).toBe(1);
    expect(secondsShown(0)).toBe(0);
  });

  it('turns urgent in the last 10 seconds only', () => {
    expect(isUrgent(10000)).toBe(true);
    expect(isUrgent(10001)).toBe(false);
    expect(isUrgent(0)).toBe(false);
  });

  it('gives the water bar as the share of time left', () => {
    expect(waterShare(20000, 40000)).toBe(0.5);
    expect(waterShare(-5, 40000)).toBe(0);
    expect(waterShare(Infinity, Infinity)).toBe(1);
  });

  it('pulses once a second in the last ten, from the start of each second', () => {
    expect(urgencyPhase(11000)).toBe(-1);
    expect(urgencyPhase(10000)).toBeCloseTo(0);
    expect(urgencyPhase(9500)).toBeCloseTo(0.5);
    expect(urgencyPhase(9001)).toBeCloseTo(0.999, 2);
    expect(urgencyPhase(8999)).toBeCloseTo(0.001, 2);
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
    const limit = showLimitMs(1.7, FIRST_SHOW_TIME_SCALE);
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
