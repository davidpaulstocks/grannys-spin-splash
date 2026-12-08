import { describe, expect, it } from 'vitest';

import {
  ENCORE_VISIBLE_MS,
  END_CARD_AUTO_MS,
  MIN_MS_BEFORE_BREAK,
  MIN_SHOWS_BEFORE_BREAK,
  NO_STAR_AUTO_MS,
  breakAllowed,
  endCountdown,
  OFFER_VISIBLE_MS,
} from '../../src/systems/autoAdvance';

describe('the end card countdown', () => {
  it('goes on soon after a star, and replays after a show with none', () => {
    expect(endCountdown(false, false)).toEqual({ delayMs: 0, runMs: END_CARD_AUTO_MS });
    expect(endCountdown(true, false)).toEqual({ delayMs: 0, runMs: NO_STAR_AUTO_MS });
  });

  it('waits for an Encore offer to have been on screen for a while first', () => {
    expect(endCountdown(true, true)).toEqual({
      delayMs: ENCORE_VISIBLE_MS,
      runMs: NO_STAR_AUTO_MS,
    });
  });
});

describe('when a pressed start may ask for a commercial break', () => {
  it('needs enough shows and enough time since the first gameplay', () => {
    expect(breakAllowed(MIN_SHOWS_BEFORE_BREAK - 1, MIN_MS_BEFORE_BREAK)).toBe(false);
    expect(breakAllowed(MIN_SHOWS_BEFORE_BREAK, MIN_MS_BEFORE_BREAK - 1)).toBe(false);
    expect(breakAllowed(MIN_SHOWS_BEFORE_BREAK, MIN_MS_BEFORE_BREAK)).toBe(true);
  });

  it('never before gameplay has started', () => {
    expect(breakAllowed(10, null)).toBe(false);
  });
});

describe('a BUY offer on the end card', () => {
  it('holds the replay of an "Almost!" card for six seconds, then the card goes on as usual', () => {
    expect(OFFER_VISIBLE_MS).toBe(6000);
    expect(endCountdown(true, false, true)).toEqual({
      delayMs: OFFER_VISIBLE_MS,
      runMs: NO_STAR_AUTO_MS,
    });
    expect(endCountdown(true, true, true).delayMs).toBe(OFFER_VISIBLE_MS);
    expect(endCountdown(true, false, false).delayMs).toBe(0);
  });

  it('never holds or lengthens a winning run: the card goes on as fast as with no offer', () => {
    expect(endCountdown(false, false, true)).toEqual(endCountdown(false, false, false));
    expect(endCountdown(false, false, true)).toEqual({ delayMs: 0, runMs: END_CARD_AUTO_MS });
  });
});
