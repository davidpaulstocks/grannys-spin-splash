import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  FORGIVE_AFTER_MS,
  MERCY_GRACE_MS,
  MERCY_MAX,
  MERCY_PLACES,
  MERCY_SOFT_MAX,
  MERCY_SOFT_PLACES,
  MERCY_RAMP_MS,
  NUDGE_AFTER_MS,
} from '../../src/scenes/concert/mercy/mercy.data';
import {
  achieveWithMercy,
  isHitRise,
  mercyApplies,
  mercyMultiplier,
  mercyStartMs,
  placeStartGift,
  nearlyAffordable,
  nudgedFor,
  padlockForgive,
  pipCount,
  pipOffset,
  chargeShare,
  newlyFull,
  ringStep,
  sustainDone,
  sustainTick,
} from '../../src/scenes/concert/mercy/mercyRules';
import { handClock, ringShows } from '../../src/scenes/concert/teach/chairGuideRules';
import type { GuideInput } from '../../src/scenes/concert/teach/chairGuideRules';
import { NEWCOMER_FIRST_THIRD_S } from '../../src/scenes/concert/concertEconomy.data';
import { simulateConcert } from '../../src/scenes/concert/concertSim';
import { markSizeRestart, takeSizeRestart } from '../../src/utils/concertResize';
import {
  beginVisit,
  clearResume,
  freshLaunch,
  noteMercyClock,
  resumed,
  resumedMercyMs,
  restoreBand,
  snapshotOnTurn,
} from '../../src/scenes/concert/resume/concertResume';
import { GHOST_MIN_ZONE_RADIUS } from '../../src/scenes/concert/buyBar.data';
import { CHAIR_TOUCH_RADIUS } from '../../src/scenes/concert/mercy/mercy.data';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

describe('the mercy multiplier', () => {
  it('is 1 for the grace period, rises smoothly to 2 and stays there', () => {
    expect(mercyMultiplier(0, 0)).toBe(1);
    expect(mercyMultiplier(MERCY_GRACE_MS, 0)).toBe(1);
    const mid = mercyMultiplier(MERCY_GRACE_MS + MERCY_RAMP_MS / 2, 0);
    expect(mid).toBeCloseTo(1 + (MERCY_MAX - 1) / 2, 6);
    expect(mercyMultiplier(MERCY_GRACE_MS + MERCY_RAMP_MS, 0)).toBe(MERCY_MAX);
    expect(mercyMultiplier(10 * MERCY_RAMP_MS, 0)).toBe(MERCY_MAX);
  });

  it('never falls as the wait grows (so it only ever helps)', () => {
    let last = 1;
    for (let ms = 0; ms <= 80_000; ms += 500) {
      const m = mercyMultiplier(ms, 2);
      expect(m).toBeGreaterThanOrEqual(last);
      last = m;
    }
  });

  it('covers the first ten places (full to five, softer to ten) and no later one', () => {
    for (let p = 0; p < MERCY_SOFT_PLACES; p++) expect(mercyApplies(p)).toBe(true);
    expect(mercyApplies(MERCY_SOFT_PLACES)).toBe(false);
    expect(mercyMultiplier(60_000, MERCY_SOFT_PLACES)).toBe(1);
    expect(mercyMultiplier(100_000, MERCY_PLACES)).toBe(MERCY_SOFT_MAX);
  });
});

describe('padlock forgiveness', () => {
  it('forgives one musician from the start in the Garden and in every padlock of places 2 to 10; none after', () => {
    expect(padlockForgive(0, 5, 0)).toBe(1);
    expect(padlockForgive(1, 5, 0, 0)).toBe(2); // places 2 to 5: the first padlock forgives one more
    expect(padlockForgive(4, 5, 0, 0)).toBe(2);
    expect(padlockForgive(5, 5, 0, 0)).toBe(1);
    expect(padlockForgive(1, 5, 0, 1)).toBe(1);
    expect(padlockForgive(MERCY_PLACES, 5, 0, 2)).toBe(1);
    expect(padlockForgive(MERCY_SOFT_PLACES, 5, 0, 0)).toBe(0);
  });

  it('opens a new place half way up the mercy ramp (a x1.5 pay from the first second) and tops the bank up to the first empty chair', () => {
    expect(mercyStartMs(0)).toBe(0);
    expect(mercyStartMs(MERCY_SOFT_PLACES)).toBe(0);
    expect(mercyMultiplier(mercyStartMs(1), 1)).toBeCloseTo(1.5, 5);
    expect(mercyMultiplier(mercyStartMs(MERCY_PLACES), MERCY_PLACES)).toBeCloseTo(1.25, 5);
    expect(placeStartGift(0, 0, 100)).toBe(0);
    expect(placeStartGift(1, 40, 100)).toBe(60);
    expect(placeStartGift(1, 400, 100)).toBe(0);
    expect(placeStartGift(1, 0, 0)).toBe(0);
    expect(placeStartGift(MERCY_PLACES, 0, 100)).toBe(100);
    expect(placeStartGift(MERCY_SOFT_PLACES, 0, 100)).toBe(0);
  });

  it('widens by one after each wait and stops at 40% of the band (3 of 5 must play)', () => {
    const [a, b] = FORGIVE_AFTER_MS as [number, number];
    expect(padlockForgive(1, 5, a - 1, 1)).toBe(1);
    expect(padlockForgive(1, 5, a, 1)).toBe(2);
    expect(padlockForgive(1, 5, b, 1)).toBe(2);
    expect(padlockForgive(0, 5, 10 * b)).toBe(2);
    expect(padlockForgive(2, 8, 10 * b, 1)).toBe(3);
  });

  it('never lets nobody have to play, and asks nothing past the first places', () => {
    expect(padlockForgive(0, 1, 100_000)).toBe(0);
    expect(padlockForgive(0, 2, 100_000)).toBe(0);
    expect(padlockForgive(MERCY_SOFT_PLACES, 8, 100_000)).toBe(0);
  });
});

describe('the nudge and the padlock charge', () => {
  it('nudges the chair after 8 s of holding 80% of its price', () => {
    expect(nearlyAffordable(79, 100)).toBe(false);
    expect(nearlyAffordable(80, 100)).toBe(true);
    expect(nudgedFor(NUDGE_AFTER_MS - 1)).toBeNull();
    expect(nudgedFor(NUDGE_AFTER_MS + 300)).toBe(300);
  });

  it('re-points the guide at the chair even after the player has bought and aimed', () => {
    const base: GuideInput = {
      chair: true,
      boughtHere: 4,
      now: 50_000,
      openedAt: 0,
      lastInputAt: 49_900,
      aimedEver: true,
      aimingNow: false,
      touchActive: false,
    };
    expect(ringShows(base)).toBe(false);
    expect(handClock(base)).toBeNull();
    expect(ringShows({ ...base, nudgedForMs: 100 })).toBe(true);
    expect(handClock({ ...base, nudgedForMs: 100 })).toBe(100);
    // the player's own aim on the chair, or a steering finger, still wins
    expect(handClock({ ...base, nudgedForMs: 100, aimingNow: true })).toBeNull();
    expect(handClock({ ...base, nudgedForMs: 100, touchActive: true })).toBeNull();
  });

  it('gives the chair a finger tap area of at least 110 px', () => {
    expect(CHAIR_TOUCH_RADIUS).toBeGreaterThanOrEqual(110);
    expect(GHOST_MIN_ZONE_RADIUS).toBeGreaterThanOrEqual(110);
  });

  it('lays one pip per seated musician (at most 12) on an arc above the padlock', () => {
    expect(pipCount(5)).toBe(5);
    expect(pipCount(40)).toBe(12);
    const pips = Array.from({ length: 5 }, (_, i) => pipOffset(i, 5, 50, 2));
    for (const p of pips) {
      expect(p.y).toBeLessThan(0);
      expect(Math.hypot(p.x, p.y)).toBeCloseTo(50, 6);
    }
    expect(pips[0]?.x).toBeLessThan(pips[4]?.x ?? 0);
    expect(pipOffset(0, 1, 50, 2).x).toBeCloseTo(0, 6);
  });

  it('counts a rise in speed share as a hit', () => {
    expect(isHitRise(0.5, 0.5)).toBe(false);
    expect(isHitRise(0.5, 0.49)).toBe(false);
    expect(isHitRise(0.5, 0.6)).toBe(true);
  });
});

describe('turning the phone keeps the band', () => {
  afterEach(() => clearResume());
  const spinners = (speeds: number[]) =>
    speeds.map((s) => ({
      playingSpeed: s,
      holdMs: 100,
      warmed: [] as number[],
      warmTo(speed: number) {
        this.warmed.push(speed);
      },
    }));

  it('carries speeds and the mercy clock across a size restart, once, for the same place', () => {
    noteMercyClock(12_345);
    markSizeRestart();
    snapshotOnTurn('garden', spinners([40, 0, 90]));
    expect(takeSizeRestart()).toBe(true);
    beginVisit('garden');
    expect(resumed()).toBe(true);
    expect(resumedMercyMs()).toBe(12_345);
    const band = spinners([0, 0, 0]);
    restoreBand(band);
    expect(band[0]?.warmed).toEqual([40]);
    expect(band[1]?.warmed).toEqual([]);
    expect(band[2]?.warmed).toEqual([90]);
    beginVisit('garden');
    expect(resumed()).toBe(false);
  });

  it('carries nothing when the scene ends for any other reason, or into another place', () => {
    snapshotOnTurn('garden', spinners([50]));
    beginVisit('garden');
    expect(resumed()).toBe(false);
    markSizeRestart();
    snapshotOnTurn('garden', spinners([50]));
    takeSizeRestart();
    beginVisit('kitchen');
    expect(resumed()).toBe(false);
  });

  it('is not a first launch, so the coach and the promise flash stay away', () => {
    expect(freshLaunch({ hasPlayed: false })).toBe(true);
    markSizeRestart();
    snapshotOnTurn('garden', spinners([50]));
    takeSizeRestart();
    beginVisit('garden');
    expect(freshLaunch({ hasPlayed: false })).toBe(false);
    expect(freshLaunch({ hasPlayed: true })).toBe(false);
  });
});

describe('the slow newcomer through the first places (simulation)', () => {
  const newcomer = simulateConcert('newcomer', 40_000, 6);
  const middling = simulateConcert('middling', 40_000, 6);
  const per = (r: { restoredAt: number[] }): number[] =>
    r.restoredAt.map((t, i) => t - (r.restoredAt[i - 1] ?? 0));

  it('restores the Garden in about 40 to 100 s, the middling player in 15 to 25 s (the owner wants the first places fast)', () => {
    expect(newcomer.restoredAt[0]).toBeGreaterThanOrEqual(40);
    expect(newcomer.restoredAt[0]).toBeLessThanOrEqual(100);
    expect(middling.restoredAt[0]).toBeGreaterThanOrEqual(15);
    expect(middling.restoredAt[0]).toBeLessThanOrEqual(25);
  });

  it('frees each of the first five places in at most 100 s (a minute and a half)', () => {
    for (const d of per(newcomer).slice(0, MERCY_PLACES)) expect(d).toBeLessThanOrEqual(100);
  });

  it('breaks the third padlock of the Garden no later than 75 s after the second', () => {
    const [, second, third] = newcomer.padlockAt;
    expect((third ?? 0) - (second ?? 0)).toBeLessThanOrEqual(75);
  });

  it('is never slower with mercy than a slow player of the old model (monotone: the newcomer only waits longer than middling)', () => {
    per(newcomer)
      .slice(0, MERCY_PLACES)
      .forEach((d, i) => expect(d).toBeGreaterThan(per(middling)[i] ?? 0));
  });

  it('shortens a padlock hold only in the first places', () => {
    expect(achieveWithMercy(75, 0, 35)).toBe(45);
    expect(achieveWithMercy(75, MERCY_SOFT_PLACES, 35)).toBe(75);
    expect(achieveWithMercy(10, 0, 35)).toBe(10);
  });

  it('breaks the Garden third padlock no more than 25 s after the second, the slow newcomer included', () => {
    const [, second, third] = newcomer.padlockAt;
    expect((third ?? 0) - (second ?? 0)).toBeLessThanOrEqual(25);
    expect(achieveWithMercy(75, 0, 35, 2, NEWCOMER_FIRST_THIRD_S)).toBe(NEWCOMER_FIRST_THIRD_S);
    expect(NEWCOMER_FIRST_THIRD_S).toBeLessThanOrEqual(25);
    // Only the Garden's third padlock is eased further.
    expect(achieveWithMercy(75, 0, 35, 1, NEWCOMER_FIRST_THIRD_S)).toBe(45);
    // Places 2 to 10 hold one fewer for every padlock, so the newcomer needs far less than the Garden's 45 s.
    expect(achieveWithMercy(75, 1, 35, 2, NEWCOMER_FIRST_THIRD_S)).toBeLessThanOrEqual(25);
  });
});

describe('the Garden third padlock for a newcomer', () => {
  it('forgives two of five from the first moment, and one of five elsewhere or on the earlier padlocks', () => {
    expect(padlockForgive(0, 5, 0, 2)).toBe(2);
    expect(padlockForgive(0, 5, 0, 0)).toBe(1);
    expect(padlockForgive(0, 5, 0, 1)).toBe(1);
    expect(padlockForgive(1, 5, 0, 2)).toBe(1);
  });

  it('breaks once 3 of 5 have played for 3 s without a break, and starts over when one falls out', () => {
    let held = 0;
    for (let i = 0; i < 11; i++) held = sustainTick(held, 3, 3, 250);
    expect(sustainDone(held)).toBe(false);
    held = sustainTick(held, 3, 3, 250);
    expect(held).toBe(3000);
    expect(sustainDone(held)).toBe(true);
    expect(sustainTick(held, 2, 3, 250)).toBe(0);
    expect(sustainTick(0, 5, 0, 250)).toBe(0);
  });

  it('fills the charge ring with the speeds of the fastest musicians needed, in steps', () => {
    expect(chargeShare([0, 0, 0, 0, 0], 3)).toBe(0);
    expect(chargeShare([1, 1, 1, 0, 0], 3)).toBe(1);
    expect(chargeShare([1, 0.5, 0, 0.2, 0], 3)).toBeCloseTo(1.7 / 3);
    expect(chargeShare([2, 2], 2)).toBe(1);
    expect(ringStep(0.5, 24)).toBe(12);
    expect(ringStep(1, 24)).toBe(24);
    expect(ringStep(-1, 24)).toBe(0);
  });

  it('dings only when another musician reaches full speed', () => {
    expect(newlyFull(1, 3)).toBe(2);
    expect(newlyFull(3, 3)).toBe(0);
    expect(newlyFull(3, 1)).toBe(0);
  });
});
