/**
 * What each blaster on the ladder costs, in coins, by its position on the ladder (0-based; the
 * Macaron Blaster is last). Worked out by `scenes/show/ladderPricing.ts` from the economy model
 * (`scenes/show/showEconomy.ts`, docs/REWARD_LOOP.md, 2026-12-08): each blaster of the journey
 * costs about 85% of what one middling attempt at its place pays with the blaster before it, so
 * a new blaster is a regular treat; the last eight are prizes beyond the journey and rise to
 * the 5,000,000 top. The three starters are free. `tests/unit/ladderPrices.test.ts` recomputes
 * the list and fails if this file has drifted from the model: rerun the generator there to
 * change it.
 */
export const LADDER_PRICES: readonly number[] = [
  0, 0, 0, 4200, 6700, 6700, 9500, 9500, 15000, 15000, 18000, 18000, 24000, 24000, 28000, 36000,
  36000, 40000, 54000, 54000, 54000, 56000, 56000, 56000, 59000, 59000, 59000, 62000, 62000, 62000,
  64000, 64000, 64000, 67000, 67000, 67000, 70000, 70000, 70000, 73000, 73000, 73000, 73000, 80000,
  80000, 80000, 80000, 84000, 84000, 84000, 84000, 89000, 89000, 89000, 89000, 94000, 94000, 94000,
  94000, 100000, 100000, 100000, 100000, 110000, 110000, 110000, 110000, 110000, 110000, 110000,
  110000, 120000, 190000, 300000, 490000, 770000, 1200000, 2000000, 3100000, 5000000,
];
