/**
 * Every hit pays (owner, 2026-12-23: "We need some VALUE/REWARD the player earns with EVERY HIT, even
 * 1 point or 1 coin: everything you do must feel like it is earning you money, building toward the big
 * accomplishment: buying the next gun"). Every splash that lands on a creature, a boss or a missile pays
 * at least this, before the launcher's coin multiple and the sideways pay share; a creature's exit pays
 * its own gold on top. In gold before scaling (the counter's own is never under 1).
 */
export const HIT_PAY = {
  /** What any landed splash pays at least. */
  base: 3,
  /** Every this many links of the chain add `chainStep`, up to `chainMax` more. */
  chainEvery: 4,
  chainStep: 1,
  chainMax: 6,
} as const;
