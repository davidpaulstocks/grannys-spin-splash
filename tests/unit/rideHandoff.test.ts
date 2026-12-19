import { describe, expect, it } from 'vitest';

import { ridePhases } from '../../src/scenes/concert/bus/busTimeline';
import { BEAT, IDLE, PLACE_BONUS, STRIP } from '../../src/scenes/concert/complete/complete.data';
import {
  beatSchedule,
  completionBonus,
  lingerMs,
  slotCountFor,
  slotWidth,
} from '../../src/scenes/concert/complete/completeRules';
import { CHEST_AUTO_OPEN_MS } from '../../src/scenes/concert/chest/placeChest.data';

/** Reveal of a blaster closes by itself about this long after the chest opens (it has a SKIP too). */
const REVEAL_MS = 3400;
const NO_TAP_BUDGET_MS = 11000;

describe('the hand-off from the third padlock to the next place', () => {
  it('needs no input: every ride, with a chest and its reveal, ends by itself inside the budget', () => {
    for (let n = 1; n <= 25; n++) {
      for (const chest of [false, true]) {
        const first = n === 1;
        const phases = { ...ridePhases(chest, first), linger: lingerMs(n) };
        const sum = Object.values(phases).reduce((a, b) => a + b, 0);
        const reveal = chest
          ? Math.max(CHEST_AUTO_OPEN_MS, phases.chest) + REVEAL_MS - phases.chest
          : 0;
        // Milestones get a longer fanfare, so they have a little more room.
        const budget = NO_TAP_BUDGET_MS + (n % 5 === 0 ? 1000 : 0);
        expect(sum + reveal).toBeLessThanOrEqual(budget);
      }
    }
  });

  it('opens the chest by itself quickly', () => {
    expect(CHEST_AUTO_OPEN_MS).toBeLessThanOrEqual(1000);
  });

  it('shows the real bank at once and lands the bonus before the tally leaves', () => {
    for (let n = 1; n <= 25; n++) {
      const t = beatSchedule(lingerMs(n));
      expect(t.tallyAt).toBeLessThan(BEAT.starsAtMs);
      expect(t.tallyFadeAt).toBeGreaterThanOrEqual(t.tallyDoneAt);
      expect(t.leaveAt).toBeGreaterThanOrEqual(t.bannerAt + BEAT.stampAfterBannerMs);
    }
  });

  it('pays a positive, growing completion bonus', () => {
    expect(completionBonus(1)).toBe(PLACE_BONUS.base + PLACE_BONUS.perPlace);
    expect(completionBonus(10)).toBeGreaterThan(completionBonus(1));
  });

  it('keeps animal slots big enough on a phone, and nudges an idle player before the budget is long gone', () => {
    for (const w of [360, 390, 414, 720]) {
      expect(slotWidth(w, slotCountFor(w))).toBeGreaterThanOrEqual(
        slotCountFor(w) <= 3 ? 0 : STRIP.minSlot,
      );
    }
    expect(slotCountFor(390)).toBeLessThanOrEqual(7);
    expect(IDLE.nudgeAfterMs).toBeLessThanOrEqual(NO_TAP_BUDGET_MS);
  });
});
