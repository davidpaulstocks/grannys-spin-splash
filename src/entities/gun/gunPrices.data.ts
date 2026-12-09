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
  0, 0, 0, 5200, 9300, 12000, 22000, 22000, 37000, 37000, 42000, 42000, 55000, 55000, 65000, 86000,
  86000, 92000, 130000, 130000, 130000, 130000, 130000, 130000, 140000, 140000, 140000, 150000,
  150000, 150000, 150000, 150000, 150000, 160000, 160000, 160000, 170000, 170000, 170000, 180000,
  180000, 180000, 180000, 190000, 190000, 190000, 190000, 200000, 200000, 200000, 200000, 220000,
  220000, 220000, 220000, 230000, 230000, 230000, 230000, 240000, 240000, 240000, 240000, 260000,
  260000, 260000, 260000, 270000, 270000, 270000, 270000, 290000, 410000, 590000, 840000, 1200000,
  1700000, 2500000, 3500000, 5000000,
];
