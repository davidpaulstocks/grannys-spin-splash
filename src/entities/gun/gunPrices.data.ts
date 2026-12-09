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
  0, 0, 0, 3600, 5800, 8300, 13000, 14000, 22000, 22000, 28000, 28000, 37000, 37000, 43000, 57000,
  57000, 62000, 86000, 86000, 86000, 90000, 90000, 90000, 94000, 94000, 94000, 98000, 98000, 98000,
  100000, 100000, 100000, 110000, 110000, 110000, 110000, 110000, 110000, 120000, 120000, 120000,
  120000, 130000, 130000, 130000, 130000, 140000, 140000, 140000, 140000, 140000, 140000, 140000,
  140000, 150000, 150000, 150000, 150000, 160000, 160000, 160000, 160000, 170000, 170000, 170000,
  170000, 180000, 180000, 180000, 180000, 190000, 290000, 430000, 650000, 970000, 1500000, 2200000,
  3300000, 5000000,
];
