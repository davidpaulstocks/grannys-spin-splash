import { describe, expect, it } from 'vitest';

import { FRONT_LENGTH_MS } from '../../src/scenes/concert/events/weather.data';
import {
  RAIN_SPEED,
  RAIN_STREAKS,
  RAIN_STREAKS_LOW,
} from '../../src/scenes/concert/events/weatherFront.data';
import {
  frontEnvelope,
  NO_WEATHER,
  scalesFor,
  stepStreak,
  streakCount,
  streakSpeed,
} from '../../src/scenes/concert/events/weatherFrontRules';

describe('weather scales', () => {
  it('clear skies change nothing', () => expect(scalesFor(null)).toEqual(NO_WEATHER));
  it('rain fills 1.5 times as fast and nothing else', () =>
    expect(scalesFor('rain')).toEqual({ fill: 1.5, wind: 1, coin: 1 }));
  it('a heatwave winds down 1.4 times as fast', () => expect(scalesFor('heatwave').wind).toBe(1.4));
  it('a golden hour doubles coins', () => expect(scalesFor('goldenHour').coin).toBe(2));
  it('a rainbow changes no scale', () => expect(scalesFor('rainbow')).toEqual(NO_WEATHER));
});

describe('front envelope', () => {
  it('is 0 before, after and at the ends', () => {
    expect(frontEnvelope(0, FRONT_LENGTH_MS.rain)).toBe(0);
    expect(frontEnvelope(FRONT_LENGTH_MS.rain, FRONT_LENGTH_MS.rain)).toBe(0);
  });
  it('holds at 1 in the middle and rises and falls smoothly', () => {
    expect(frontEnvelope(9000, 18000)).toBe(1);
    expect(frontEnvelope(400, 18000)).toBeCloseTo(0.5);
    expect(frontEnvelope(18000 - 600, 18000)).toBeCloseTo(0.5);
  });
});

describe('rain motion', () => {
  it('keeps 60 streaks, or 24 on a slow phone', () => {
    expect(streakCount(false)).toBe(RAIN_STREAKS);
    expect(streakCount(true)).toBe(RAIN_STREAKS_LOW);
    expect(RAIN_STREAKS).toBe(60);
    expect(RAIN_STREAKS_LOW).toBe(24);
  });
  it('speeds stay near the fall speed', () => {
    expect(streakSpeed(0.5)).toBeCloseTo(RAIN_SPEED);
    expect(streakSpeed(0)).toBeLessThan(streakSpeed(1));
  });
  it('a streak falls, then starts again above the top', () => {
    expect(stepStreak(0, 1000, 100, -24, 744)).toBeCloseTo(100);
    expect(stepStreak(740, 1000, 100, -24, 744)).toBeLessThan(0);
  });
});
