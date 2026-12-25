import { describe, expect, it } from 'vitest';

import { BUY } from '../../src/scenes/carnival/shop/shop.data';
import { HANDOVER } from '../../src/scenes/carnival/shop/handover.data';
import {
  buyGapMs,
  handoverDue,
  handoverOpens,
  isHandover,
} from '../../src/scenes/carnival/shop/handover';
import {
  LADDER,
  padlockGold,
  priceOf,
  villainBurst,
  villainGold,
} from '../../src/scenes/carnival/shop/launcherEconomy';

const second = LADDER[1] ?? '';
const sixth = LADDER[HANDOVER.lastRung] ?? '';
const seventh = LADDER[HANDOVER.lastRung + 1] ?? '';

describe('launchers 2 to 6 are handed over (P3)', () => {
  it('names the hand-over rungs: 1 to 5, never the starter or the seventh', () => {
    expect(isHandover(LADDER[0] ?? '')).toBe(false);
    expect(isHandover(second)).toBe(true);
    expect(isHandover(sixth)).toBe(true);
    expect(isHandover(seventh)).toBe(false);
    expect(isHandover(null)).toBe(false);
    expect(buyGapMs(second)).toBe(HANDOVER.gapMs);
    expect(buyGapMs(seventh)).toBe(BUY.minGapMs);
  });

  it('a milestone tops the bar up for a hand-over rung, never for an idle tab or the seventh', () => {
    expect(handoverDue(second)).toBe(true);
    expect(handoverDue(second, 3)).toBe(true);
    expect(handoverDue(second, 0)).toBe(false);
    expect(handoverDue(seventh)).toBe(false);
  });

  it('opens by itself with no card, past the gap, never while a villain is out', () => {
    expect(handoverOpens(second, true, HANDOVER.gapMs)).toBe(true);
    expect(handoverOpens(second, false, HANDOVER.gapMs)).toBe(false);
    expect(handoverOpens(second, true, HANDOVER.gapMs - 1)).toBe(false);
    expect(handoverOpens(second, true, HANDOVER.gapMs, true)).toBe(false);
    expect(handoverOpens(seventh, true, Infinity)).toBeNull();
  });

  it('tops a padlock or a villain up to the next price in any world, else pays the milestone', () => {
    for (const world of [0, 1, 4]) {
      const ask = { next: second, gold: 100, world, portrait: false, ownShots: 3, chest: false };
      expect(padlockGold(ask)).toBe(
        Math.max(priceOf(second) - 100, padlockGold({ ...ask, next: seventh })),
      );
    }
    // Inside the gap the bar is still filled; the opening waits for the gap (`handoverOpens`).
    const inGap = { next: second, gold: 0, world: 0, portrait: false, sinceBuyMs: 1000, chest: false };
    expect(padlockGold(inGap)).toBe(priceOf(second));
    expect(padlockGold({ ...inGap, ownShots: 0 })).toBe(0);
    const v = { next: sixth, gold: 0, world: 1, portrait: true };
    expect(villainBurst(v)).toBe(Math.max(priceOf(sixth, true), villainGold(sixth, true)));
    expect(villainBurst({ ...v, gold: priceOf(sixth, true) })).toBe(villainGold(sixth, true));
    expect(villainBurst({ ...v, next: null })).toBe(0);
  });
});
