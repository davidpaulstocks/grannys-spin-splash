import { describe, expect, it } from 'vitest';

import {
  aimedAtChair,
  handClock,
  handShows,
  HAND_FIRST_MS,
  HAND_IDLE_MS,
  HAND_PERIOD_MS,
  HAND_SHOW_MS,
  RING_UNTIL_PURCHASES,
  ringShows,
  type GuideInput,
} from '../../src/scenes/concert/teach/chairGuideRules';

const base: GuideInput = {
  chair: true,
  boughtHere: 0,
  now: 10000,
  openedAt: 0,
  lastInputAt: 0,
  aimedEver: false,
  aimingNow: false,
  touchActive: false,
};

describe('ringShows', () => {
  it('rings an empty chair early in the place, never an absent one', () => {
    expect(ringShows(base)).toBe(true);
    expect(ringShows({ ...base, chair: false })).toBe(false);
    expect(ringShows({ ...base, boughtHere: RING_UNTIL_PURCHASES })).toBe(false);
    expect(ringShows({ ...base, boughtHere: 1 })).toBe(true);
  });
});

describe('handClock', () => {
  it('waits a moment at the start of every place, then runs', () => {
    expect(handClock({ ...base, now: HAND_FIRST_MS - 1 })).toBeNull();
    expect(handClock({ ...base, now: HAND_FIRST_MS + 50 })).toBe(50);
  });
  it('never shows without a chair or while the player aims at it', () => {
    expect(handClock({ ...base, chair: false })).toBeNull();
    expect(handClock({ ...base, aimingNow: true })).toBeNull();
    expect(handClock({ ...base, touchActive: true })).toBeNull();
  });
  it('stays away once the player has aimed at the chair, until they are idle', () => {
    const aimed = { ...base, aimedEver: true, lastInputAt: 9000 };
    expect(handClock(aimed)).toBeNull();
    expect(handClock({ ...aimed, now: 9000 + HAND_IDLE_MS + 100 })).toBe(100);
  });
  it('after the first purchase of the place only an idle player gets the hand', () => {
    const bought = { ...base, boughtHere: 1, lastInputAt: 9500 };
    expect(handClock(bought)).toBeNull();
    expect(handClock({ ...bought, lastInputAt: 1000, now: 1000 + HAND_IDLE_MS })).toBe(0);
  });
});

describe('handShows', () => {
  it('shows, rests and repeats every period, never with no clock', () => {
    expect(handShows(null)).toBe(false);
    expect(handShows(0)).toBe(true);
    expect(handShows(HAND_SHOW_MS - 1)).toBe(true);
    expect(handShows(HAND_SHOW_MS + 1)).toBe(false);
    expect(handShows(HAND_PERIOD_MS + 10)).toBe(true);
  });
});

describe('aimedAtChair', () => {
  it('is on the chair near it and off it far away', () => {
    const chair = { x: 100, y: 100 };
    expect(aimedAtChair({ x: 110, y: 100 }, chair, 40)).toBe(true);
    expect(aimedAtChair({ x: 300, y: 100 }, chair, 40)).toBe(false);
  });
});
