/**
 * How a world's gold is measured against the blaster it is for (the owner, 2026-12-31: "I should be earning
 * just enough to afford the next gun, and it should feel like an exciting moment"). Everything is in prices:
 * 1 is what the villain's blaster costs. The raw pay of play was measured with the scripted players of
 * `tools/reward-check/bank.mjs` (docs/REWARD_LOOP.md, "Just enough"): 2.2 to 3.5 prices in the first world,
 * most of it in the opening's stamped chains, and 0.3 to 1.3 (a middling player about 0.65) in later ones.
 */

export const PURSE = {
  /** The raw pay, in prices, that earns half the room a world has: in the first world and after it. */
  halfFirst: 2.3,
  halfLater: 0.5,
  /** The most play alone may add to the bank in a world, however much is splashed. */
  roomMax: 0.9,
  /** Play fills the bank toward this: the villain's gold is what makes the blaster affordable. */
  playTop: 1,
  /** Never less room than this (a player who was short last time, or whose bank is full already). */
  roomMin: 0.5,
  roomMinFull: 0.25,
  /** The villain's gold for a middling fight (`payout/` cuts it by how the fight went: 0.4 to 1.1). */
  villainPot: 0.75,
  /** What is left over after the price bends toward this and never reaches it. */
  surplusMax: 0.5,
  /** A bank this near the price is helped over it: nobody is short by a handful of coins. */
  nearly: 0.92,
  /** Where a helped bank ends, just above the price. */
  justOver: 1.02,
} as const;

/** An older save's bank is cut, once, to this many times the next blaster's price (never raised). */
export const MIGRATED_BANK_PRICES = 1;
