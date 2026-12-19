import { describe, expect, it } from 'vitest';

import {
  HANDOVER_BUDGET_MS,
  HANDOVER_TAP_BUDGET_MS,
} from '../../src/scenes/concert/bus/handover.data';
import { bandStartsAtMs, handoverMs, rideMs } from '../../src/scenes/concert/bus/handoverTimeline';
import { BEAT, IDLE, PLACE_BONUS, STRIP } from '../../src/scenes/concert/complete/complete.data';
import {
  beatSchedule,
  completionBonus,
  lingerMs,
  slotCountFor,
  slotWidth,
} from '../../src/scenes/concert/complete/completeRules';
import { CHEST_AUTO_OPEN_MS } from '../../src/scenes/concert/chest/placeChest.data';

/** The hand-over before this change, for the record: climax 2.0 s + a ride with a 3.4 s reveal inside it (about 10 to 12 s). */
const BEFORE_FIRST_CHEST_MS = 2000 + 200 + 2000 + 700 + 800 + 950 + 2000 + 600 + 1000 + 200;

describe('the hand-off from the third padlock to the next place', () => {
  it('is playable inside 7 seconds with no input, for every place, first ride or not, chest or not', () => {
    for (let n = 1; n <= 25; n++) {
      for (const chest of [false, true]) {
        const total = handoverMs({
          first: n === 1,
          chest,
          lingerMs: lingerMs(n),
          pressAtMs: null,
        });
        expect(total).toBeLessThanOrEqual(HANDOVER_BUDGET_MS);
      }
    }
  });

  it('is much shorter than the old hand-over (about 10.5 s for the first place)', () => {
    const now = handoverMs({ first: true, chest: true, lingerMs: lingerMs(1), pressAtMs: null });
    expect(now).toBeLessThan(BEFORE_FIRST_CHEST_MS - 3000);
  });

  it('is playable inside 4 seconds after a press in the card first second', () => {
    for (let n = 1; n <= 25; n++) {
      for (const chest of [false, true]) {
        for (const pressAtMs of [0, 300, 1000]) {
          const total = handoverMs({
            first: n === 1,
            chest,
            lingerMs: lingerMs(n),
            pressAtMs,
          });
          expect(total).toBeLessThanOrEqual(HANDOVER_TAP_BUDGET_MS);
        }
      }
    }
  });

  it('starts the next place band before the ride ends, and a press never lengthens a ride', () => {
    for (let n = 1; n <= 25; n++) {
      const c = { first: n === 1, chest: true, lingerMs: lingerMs(n), pressAtMs: null };
      expect(bandStartsAtMs(c)).toBeLessThan(rideMs(c));
      expect(rideMs({ ...c, pressAtMs: 500 })).toBeLessThanOrEqual(rideMs(c));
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

  it('keeps the complete card a stamp of about 1.2 seconds', () => {
    for (let n = 1; n <= 25; n++) expect(lingerMs(n)).toBeLessThanOrEqual(1500);
    expect(lingerMs(1)).toBeLessThanOrEqual(1200);
  });

  it('pays a positive, growing completion bonus', () => {
    expect(completionBonus(1)).toBe(PLACE_BONUS.base + PLACE_BONUS.perPlace);
    expect(completionBonus(10)).toBeGreaterThan(completionBonus(1));
  });

  it('keeps animal slots big enough on a phone, and nudges an idle player', () => {
    for (const w of [360, 390, 414, 720]) {
      expect(slotWidth(w, slotCountFor(w))).toBeGreaterThanOrEqual(
        slotCountFor(w) <= 3 ? 0 : STRIP.minSlot,
      );
    }
    expect(slotCountFor(390)).toBeLessThanOrEqual(7);
    expect(IDLE.nudgeAfterMs).toBeLessThanOrEqual(HANDOVER_BUDGET_MS * 2);
  });
});
