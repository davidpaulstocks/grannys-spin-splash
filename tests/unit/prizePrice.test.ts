/** The one blaster a world is bought (the owner, 2026-12-31): what it costs. What 25 worlds of buying do to the bank is `purseJourney.test.ts`. */

import { describe, expect, it } from 'vitest';

import { LADDER, launcherPrices } from '../../src/scenes/carnival/shop/launcherEconomy';
import { priceAt, prizePrice } from '../../src/scenes/carnival/shop/prizePrice';

const START = LADDER[0] ?? '';

describe('what a prize costs', () => {
  it('is the ladder’s own price at first, and never more than that', () => {
    expect(prizePrice(LADDER[3] ?? '')).toBe(launcherPrices()[3]);
    for (let r = 3; r < LADDER.length; r += 3)
      expect(prizePrice(LADDER[r] ?? '')).toBeLessThanOrEqual((launcherPrices()[r] ?? 0) * 1.05);
    expect(prizePrice(START)).toBe(0);
    expect(prizePrice('nobody')).toBe(0);
  });

  it('climbs every world, upright too', () => {
    for (const portrait of [false, true]) {
      let last = 0;
      for (let r = 3; r <= 75; r += 3) {
        const p = prizePrice(LADDER[r] ?? '', portrait);
        expect(p, `rung ${r}`).toBeGreaterThan(last);
        last = p;
      }
    }
  });

  it('a first prize never costs more than the bank', () => {
    expect(priceAt(2900, 1200.7, true)).toBe(1200);
    expect(priceAt(2900, 5000, true)).toBe(2900);
    expect(priceAt(2900, 1200, false)).toBe(2900);
  });
});
