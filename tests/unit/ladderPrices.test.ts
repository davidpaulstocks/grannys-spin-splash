import { describe, expect, it, vi } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import { LADDER_PRICES } from '../../src/entities/gun/gunPrices.data';
import {
  LADDER_LENGTH,
  LADDER_TOP,
  LATER_PRICE_FROM,
  LATER_PRICE_SHARE,
  MAX_STEP,
  ladderPrices,
} from '../../src/scenes/show/ladderPricing';
import { attemptTotal } from '../../src/scenes/show/showEconomy';
import { expectedIndex } from '../../src/systems/blasterNeed';

/** config.ts pulls in Phaser (which needs a canvas); the pay rules only want the two canvas sizes. */
vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

describe('what the blasters cost', () => {
  it('is exactly what the economy model works out (rerun the generator if this fails)', () => {
    expect(LADDER_PRICES).toEqual(ladderPrices());
  });

  it('puts every price on the ladder, never decreasing, the three starters free and the last at the top', () => {
    expect(GUN_LADDER.map((g) => g.cost)).toEqual([...LADDER_PRICES]);
    expect(LADDER_PRICES).toHaveLength(LADDER_LENGTH);
    expect(LADDER_PRICES.slice(0, 3)).toEqual([0, 0, 0]);
    for (let i = 1; i < LADDER_PRICES.length; i++) {
      expect(LADDER_PRICES[i]).toBeGreaterThanOrEqual(LADDER_PRICES[i - 1] ?? 0);
    }
    expect(LADDER_PRICES[LADDER_LENGTH - 1]).toBe(LADDER_TOP);
  });

  it('never steps up by much more than 1.6 times (after rounding) from one blaster to the next', () => {
    for (let i = 4; i < LADDER_PRICES.length; i++) {
      expect((LADDER_PRICES[i] ?? 0) / (LADDER_PRICES[i - 1] ?? 1)).toBeLessThan(MAX_STEP * 1.05);
    }
  });

  it('prices the first rungs of a climb of the order of the pay of an attempt at their place, scaled by the share', () => {
    for (const place of [3, 8, 17, 24]) {
      const rung = Math.max(LATER_PRICE_FROM, expectedIndex(place - 1) + 1);
      const pay = attemptTotal(place, rung - 1);
      expect(LADDER_PRICES[rung] ?? 0).toBeLessThanOrEqual(pay * LATER_PRICE_SHARE * 1.8);
      expect(LADDER_PRICES[rung] ?? 0).toBeGreaterThan(pay * LATER_PRICE_SHARE * 0.2);
    }
  });
});
