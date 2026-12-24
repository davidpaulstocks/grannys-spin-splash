/**
 * The boss mercy and the visible finish line (owner, 2026-12-23: "the boss looks like it's about to
 * die, but then you're actually the one who dies and you have to start again, which is quite
 * confusing"). Every number of both lives here.
 */

export const MERCY = {
  /** The villain's health share at or under which a would-be knock-out is forgiven, once a fight. */
  bossShare: 0.25,
  /** Granny's blink-safety after a forgiven hit, ms (a plain hit gives HEALTH.mercyMs, 1500). */
  safeMs: 2600,
  /** The villain reels after a forgiven hit: his next attack waits this long, ms. */
  staggerMs: 1800,
  /** The golden heart's pop: how long it shows, ms, and how big against a HUD heart. */
  popMs: 1100,
  popScale: 2.6,
} as const;

/** The "nearly beaten" look of a villain at or under this health share (from 40%: the finish is in sight sooner; PFT pass plan, bet A). */
export const FINISH = {
  share: 0.4,
  /** Dizzy stars circling over his head: how many, how far out (share of his size), turns a second. */
  stars: 3,
  starOrbit: 0.32,
  starTurnHz: 0.7,
  starScale: 1.7,
  /** A sweat drop flies off his head this often, ms. */
  sweatEveryMs: 380,
  /** He totters: a lean this big, rad, this many times a second (stronger while he reels from a mercy). */
  wobbleRad: 0.09,
  wobbleHz: 3.2,
  staggerWobble: 2.4,
  /** The boss bar flashes: a gold glow over it this many times a second. */
  barFlashHz: 2.6,
  barGlowAlpha: 0.55,
} as const;
