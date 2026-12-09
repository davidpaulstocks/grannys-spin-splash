/**
 * What each blaster on the ladder costs, in coins, by its position on the ladder (0-based; the
 * Macaron Blaster is last). Worked out by `scenes/show/ladderPricing.ts` from the economy model
 * (`scenes/show/showEconomy.ts`, docs/REWARD_LOOP.md, 2026-12-09): a place asks for one new
 * blaster, the first three cost one to four shows of the place before it (cheap and quick), and
 * from then on a blaster costs about ten shows of pay, which with the map coins that come with
 * each show is about three shows of income. The rungs past the 25th place are prizes and rise to
 * the 5,000,000 top. The Shark Soaker, the starter, is free. `tests/unit/ladderPrices.test.ts`
 * recomputes the list and fails if this file has drifted from the model: print `ladderPrices()`
 * to change it.
 */
export const LADDER_PRICES: readonly number[] = [
  0, 3700, 7400, 15000, 30000, 60000, 120000, 220000, 250000, 280000, 320000, 360000, 410000,
  470000, 530000, 590000, 700000, 710000, 730000, 730000, 740000, 760000, 770000, 780000, 790000,
  820000, 850000, 880000, 910000, 940000, 970000, 1000000, 1000000, 1100000, 1100000, 1200000,
  1200000, 1200000, 1300000, 1300000, 1400000, 1400000, 1500000, 1500000, 1600000, 1600000, 1700000,
  1800000, 1800000, 1900000, 2000000, 2000000, 2100000, 2200000, 2200000, 2300000, 2400000, 2500000,
  2600000, 2700000, 2800000, 2900000, 3000000, 3100000, 3200000, 3300000, 3400000, 3500000, 3700000,
  3800000, 3900000, 4100000, 4200000, 4400000, 4500000, 4700000, 4800000, 5000000,
];
