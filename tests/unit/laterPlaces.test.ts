import { describe, expect, it } from 'vitest';

import { simulateConcert } from '../../src/scenes/concert/concertSim';
import {
  CHAIR_TIP_AFTER_MS,
  STALL_HARD_LATER_MS,
  STALL_HARD_MS,
} from '../../src/scenes/concert/mercy/stall.data';
import {
  chairTip,
  StallClock,
  stallBreaks,
  stallForgive,
} from '../../src/scenes/concert/mercy/stallRules';

const FRAME_MS = 100;
const GAP_LIMIT_S = 25;

/** When (ms) a padlock that is the only thing left is forced, with `seated` musicians and no purchase. */
function forcedAt(placeIndex: number, padlock: number): number {
  const clock = new StallClock();
  for (let t = 0; t < 120_000; t += FRAME_MS) {
    const v = clock.tick({
      dtMs: FRAME_MS,
      counting: true,
      waiting: true,
      padlock,
      seated: 8,
      placeIndex,
    });
    if (v.forced) return t;
  }
  return Infinity;
}

describe('the stall breaker in places 2 to 10', () => {
  it('breaks every padlock within 25 s, the third included, and forgives from 10 s', () => {
    for (let place = 1; place < 10; place++) {
      for (const padlock of [0, 1, 2]) {
        expect(forcedAt(place, padlock)).toBeLessThanOrEqual(25_000 + FRAME_MS);
      }
      expect(stallForgive(9_999, 2, 8, place)).toBe(0);
      expect(stallForgive(10_000, 2, 8, place)).toBe(1);
      expect(stallBreaks(25_000, 2, place)).toBe(true);
    }
    expect(STALL_HARD_LATER_MS).toBeLessThan(STALL_HARD_MS);
  });

  it('keeps the Garden at 30 s for the third padlock and the places after the tenth as before', () => {
    expect(forcedAt(0, 2)).toBeGreaterThan(29_000);
    expect(forcedAt(0, 2)).toBeLessThanOrEqual(30_000 + FRAME_MS);
    expect(forcedAt(10, 2)).toBeGreaterThan(29_000);
    expect(stallForgive(10_000, 2, 8, 0)).toBe(0);
  });

  it('a purchase does not push the hard cap past 25 s', () => {
    const clock = new StallClock();
    let at = Infinity;
    for (let t = 0; t < 90_000 && at === Infinity; t += FRAME_MS) {
      if (t > 0 && t % 8_000 === 0) clock.purchased();
      const v = clock.tick({
        dtMs: FRAME_MS,
        counting: true,
        waiting: true,
        padlock: 2,
        seated: 8,
        placeIndex: 4,
      });
      if (v.forced) at = t;
    }
    expect(at).toBeLessThanOrEqual(STALL_HARD_LATER_MS + FRAME_MS);
  });

  it('tips an unaffordable chair once after a few seconds, in places 2 to 10 only', () => {
    expect(chairTip(3, CHAIR_TIP_AFTER_MS - 1, 10, 100)).toBe(0);
    expect(chairTip(3, CHAIR_TIP_AFTER_MS, 10, 100)).toBe(90);
    expect(chairTip(3, CHAIR_TIP_AFTER_MS, 500, 100)).toBe(0);
    expect(chairTip(0, 60_000, 10, 100)).toBe(0);
    expect(chairTip(10, 60_000, 10, 100)).toBe(0);
  });
});

describe('the slow newcomer through places 2 to 10 (simulation)', () => {
  const result = simulateConcert('newcomer', 6_000, 10);

  it('breaks every padlock within 25 s of the one before it', () => {
    expect(result.padlockAt.length).toBe(30);
    const restored = result.restoredAt;
    for (let place = 1; place < 10; place++) {
      let last = restored[place - 1] ?? 0;
      for (let i = 0; i < 3; i++) {
        const at = result.padlockAt[place * 3 + i] ?? Infinity;
        expect(at - last, `place ${place + 1} padlock ${i + 1}`).toBeLessThanOrEqual(GAP_LIMIT_S);
        last = at;
      }
    }
  });

  it('frees each of places 2 to 10 in 20 to 60 s of play', () => {
    for (let place = 1; place < 10; place++) {
      const span = (result.restoredAt[place] ?? 0) - (result.restoredAt[place - 1] ?? 0);
      expect(span).toBeGreaterThanOrEqual(20);
      expect(span).toBeLessThanOrEqual(60);
    }
  });
});
