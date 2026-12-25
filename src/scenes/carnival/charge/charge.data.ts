/**
 * The charged blast (the owner: "when you pull back the catapult, for a couple of seconds, it builds up
 * the pressure and then does a massive blast... wipes out everything above it"). Every number of it is
 * here; `CHARGE_ON = false` switches the whole of it off (a pull then throws exactly as before).
 */

/** The kill switch. */
export const CHARGE_ON = true;

export const CHARGE = {
  /** The pull must be held this still (px of finger travel) ... */
  slopPx: 16,
  /** ... for this long before pressure starts to build, ms (a normal aiming drag never charges). */
  stillMs: 300,
  /** From the first pressure to FULL, ms. */
  fillMs: 1800,
  /** Below this share a release is a plain throw, exactly as before (0.3 s still + 0.12 x 1.8 s = 0.52 s held). */
  minShare: 0.12,
  /** At or above this share the release is the full blast. */
  fullShare: 0.999,
  /** After a blast the next pressure cannot start for this long, ms (the launcher pumps back up). */
  cooldownMs: 2500,
} as const;

/** What a release does, by its share of a full charge (`chargeRules.blastShape`). */
export const BLAST = {
  /** A partial blast's end splash is this many bomb radii at 25% (1 bomb radius at none). */
  popRadiusMul: 3,
  /** The share at which the end splash reaches its full size. */
  popFullShare: 0.25,
  /** A bomb's radius on screen for the shapes above, px. */
  bombRadiusPx: 30,
  /** The full blast is this share of the screen's width where it meets the top of the screen. */
  topWidthShare: 0.65,
  /** The full blast's width as it leaves the launcher, px. */
  baseHalfPx: 46,
  /** How far past the top of the screen the full blast reaches (so the whole height is covered), share of the height. */
  overreach: 0.2,
  /** Streaks drawn: 1 at 25%, 3 at about 45%, 5 at 60% (the full blast is one solid sheet). */
  streakFrom: 0.2,
  streakSpan: 0.4,
  /** The most things one blast may pop (a phone: `maxPopsLow`). */
  maxPops: 40,
  maxPopsLow: 24,
  /** The wave reaches the far end this long after the release, ms (things pop as it reaches them). */
  sweepMs: 170,
  /** The first pops wait this long (the column is still leaving the muzzle), ms. */
  sweepLeadMs: 30,
  /** The world holds still at a full release, ms (not on a phone). */
  hitStopMs: 90,
  /** An open boss in the way loses this share of his health to a full blast (a partial one, less). */
  bossShare: 0.12,
  /** His shield is knocked aside this long, ms. */
  shieldKnockMs: 1500,
  /** The chain may grow by at most this many links from one blast. */
  chainAddMax: 8,
} as const;

/**
 * Pay: the first `fullPayPops` pops of a blast pay in full, the rest `tailPayScale` of their pay, so a
 * crowded screen still showers coins but a perfectly cycled blast pays no more than about 1.5x what
 * normal chain play does in the same time (`tests/unit/chargeRules.test.ts` holds it).
 */
export const BLAST_PAY = {
  fullPayPops: 5,
  tailPayScale: 0.035,
} as const;

/** The model normal chain play is measured against (assumptions, not measurements). */
export const PLAY_MODEL = {
  /** A good player's pops a second with normal throws. */
  normalPopsPerS: 1.1,
  /** The chain a good player is holding when a cycle begins. */
  steadyChain: 5,
  /** The pops a perfectly aimed full blast makes on a crowded screen. */
  blastPops: 35,
  /** The pops a blast makes on an ordinary wave. */
  typicalBlastPops: 8,
} as const;

/** Looks: the ring of pressure around the launcher. */
export const RING = {
  ticks: 28,
  radiusPx: 92,
  /** Shake of the band, ring and glow at full pressure, px. */
  shakePx: 8,
  /** Camera micro-shake intensity at full pressure. */
  camShake: 0.0032,
} as const;
