/**
 * The lent launcher (docs/PFT_PASS_PLAN_2026-12-24.md, section 0.1 and bet B part 4, package P4): as the
 * Garden's villain lands, a top-tier launcher drops into Granny's hands by itself for 12 s, with a ring
 * counting the seconds round her hands and a fanfare; she beats him with it, and at his fall it flies to
 * the far end of the goal bar as a lit silhouette ("this is what you are working toward") while her own
 * launcher comes back. Once a session, never saved. `LEND_ON` switches the whole package off.
 */

/**
 * The package's switch (the plan's fallback: one constant if it misbehaves). Off since 2026-12-25: on his
 * iPhone the owner saw the Garden swap launchers twice "without understanding why" (OMEGA SOAKER as the
 * villain landed, his own back a few seconds later at the fall, then the chest's). A launcher is now only
 * handed over by the chest after the villain falls, and it stays.
 */
export const LEND_ON = false;

export const LEND = {
  /** The launcher lent: OMEGA SOAKER, the titan tier's top (a fan of five bombs, its own painted rig). */
  gunId: 'omega_soaker',
  /** Its power tier while held (the stream's top tier: ricochets, the gold tint). */
  tier: 3,
  /** How long it is held, ms of world time. */
  ms: 12000,
  /** The villain lands this long after he appears (his intro's touchdown, 0.55 of `BOSS_INTRO_MS` 2,400). */
  landAfterMs: 1320,
  /** Only the boss of this world number (1-based, journey order) is ever lent against. */
  world: 1,
  /** While lent, each throw that lands on him takes at least `1 / hitsToBeat` of his health... */
  hitsToBeat: 3,
  /** ...at most once in this long (a fan's five bombs share it), ms... */
  floorOnceMs: 900,
  /** ...and every hit does this many times what it would have. */
  damageScale: 2.5,
} as const;

/** The ring round her hands: one pip a second, gone as the second passes. */
export const LEND_RING = {
  pips: 12,
  /** The ring's radius round her hands, px (upright a little smaller). */
  radiusPx: 92,
  radiusPortraitPx: 78,
  /** Her hands are this far under the launcher's muzzle (as the prize places them). */
  handsBelowMuzzlePx: 70,
  pipScale: 1,
  /** The gold glow behind her hands, its scale and alpha (left out on a light device). */
  glowScale: 1.5,
  glowAlpha: 0.45,
  depth: 72,
  /** The last seconds blink. */
  blinkFromS: 3,
} as const;

/** The flight to the goal bar and the silhouette that waits there. */
export const LEND_GOAL = {
  flightMs: 900,
  /** The silhouette's size against the next launcher's ring radius. */
  sizeShare: 1.7,
  /** Gap from the bar's start, px (sideways); below the ring past the money row, px (upright). */
  gapPx: 14,
  belowPortraitPx: 54,
  /** Its dark fill and its lit rim. */
  shade: 0x1f2138,
  shadeAlpha: 0.88,
  rim: 0xffc93c,
  glowAlpha: 0.5,
  /** The slow breath of its glow, Hz. */
  breathHz: 0.8,
  depth: 86,
} as const;
