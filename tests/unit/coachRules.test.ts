import { describe, expect, it } from 'vitest';

import { COACH_ROUND_MS, coachFrame, coachShows } from '../../src/scenes/concert/touch/coachRules';
import {
  COACH_BEATS,
  COACH_IDLE_RETURN_MS,
  COACH_START_MS,
} from '../../src/scenes/concert/touch/touch.data';

const base = {
  now: 5000,
  openedAt: 0,
  lastTouchAt: null,
  interrupts: 0,
  grabUsed: false,
  firePressed: false,
};

describe('coachShows', () => {
  it('waits a moment, then shows to a player who has not touched', () => {
    expect(coachShows({ ...base, now: COACH_START_MS - 1 })).toBe(false);
    expect(coachShows(base)).toBe(true);
  });
  it('stops once the player has dragged and fired', () => {
    expect(coachShows({ ...base, grabUsed: true })).toBe(true);
    expect(coachShows({ ...base, grabUsed: true, firePressed: true })).toBe(false);
  });
  it('steps aside for a touch and returns once after being idle', () => {
    const touched = { ...base, lastTouchAt: 5000, interrupts: 1 };
    expect(coachShows({ ...touched, now: 5000 + COACH_IDLE_RETURN_MS - 1 })).toBe(false);
    expect(coachShows({ ...touched, now: 5000 + COACH_IDLE_RETURN_MS })).toBe(true);
    expect(coachShows({ ...touched, interrupts: 2, now: 99999 })).toBe(false);
  });
});

describe('coachFrame', () => {
  it('rests, drags out, holds, drags back, then presses FIRE', () => {
    expect(coachFrame(0).drag).toBe(0);
    const out = coachFrame(COACH_BEATS.rest + COACH_BEATS.out / 2);
    expect(out.drag).toBeGreaterThan(0);
    expect(out.drag).toBeLessThan(1);
    expect(out.jet).toBe(true);
    expect(coachFrame(COACH_BEATS.rest + COACH_BEATS.out + 10).drag).toBe(1);
    const fire = coachFrame(COACH_ROUND_MS - COACH_BEATS.press / 2);
    expect(fire.onFire).toBe(true);
    expect(fire.drag).toBe(0);
  });
  it('repeats', () => {
    expect(coachFrame(COACH_ROUND_MS + 10)).toEqual(coachFrame(10));
  });
});
