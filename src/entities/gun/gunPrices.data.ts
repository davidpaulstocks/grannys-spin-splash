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
  0, 0, 0, 4200, 6700, 6700, 9400, 9400, 15000, 15000, 18000, 18000, 24000, 24000, 27000, 36000,
  36000, 39000, 53000, 53000, 53000, 56000, 56000, 56000, 58000, 58000, 58000, 61000, 61000, 61000,
  63000, 63000, 63000, 66000, 66000, 66000, 70000, 70000, 70000, 73000, 73000, 73000, 73000, 78000,
  78000, 78000, 78000, 83000, 83000, 83000, 83000, 88000, 88000, 88000, 88000, 93000, 93000, 93000,
  93000, 99000, 99000, 99000, 99000, 100000, 100000, 100000, 100000, 110000, 110000, 110000, 110000,
  120000, 190000, 300000, 490000, 770000, 1200000, 2000000, 3100000, 5000000,
];
