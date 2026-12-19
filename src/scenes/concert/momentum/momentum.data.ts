/**
 * First-25-seconds momentum (Poki playtests, 2026-12-19: players left with one or two padlocks done
 * and nothing visibly about to happen). Rules: momentumRules.ts.
 */

/** The third padlock's glow: radius, solid core and depth (just under the pips at 206), its pulse (ms) and alpha range. */
export const LAST_GLOW = {
  radius: 96,
  solid: 30,
  depth: 205,
  pulseMs: 900,
  alphaLow: 0.3,
  alphaHigh: 0.95,
  scalePulse: 0.12,
} as const;

/** The first Splash Frenzy's gift egg. */
export const GIFT = {
  /** It waits this long after the Frenzy begins (the padlock's own moment plays first), ms. */
  delayMs: 900,
  /** Falls from this far above its landing point, px, over this long, ms. */
  dropPx: 360,
  dropMs: 480,
  /** Wobbles this long before it pops, ms, rocking this many degrees. */
  wobbleMs: 560,
  wobbleDeg: 16,
  /** Its size: half-width and half-height, logical px. */
  halfW: 40,
  halfH: 52,
  /** The coins it pays: this share of the next chair's price, at least this many, else the floor when every chair is taken. */
  priceShare: 0.75,
  minCoins: 40,
  floorCoins: 60,
  /** The coin shower: how many coins burst out, how far they rise, how long they take to fly to the counter, ms. */
  coins: 14,
  burstPx: 150,
  burstMs: 320,
  flyMs: 620,
  flyStaggerMs: 28,
  coinHalf: 18,
  depth: 235,
  /** Players who have freed this many places or more get no gift. */
  fewPlaces: 3,
} as const;
