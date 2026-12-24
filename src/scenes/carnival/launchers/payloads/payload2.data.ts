/**
 * Every number of the four phase-2 payloads behind the `pay` arm (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md
 * section 3.5): the seeker, the geyser, the sticky blob and the boomerang. Starting values for tuning;
 * the rules that read them are pure and unit-tested. Where a payload stands in for a built one (the
 * catalogue's fallback: seeker for the triple, geyser for the wide, sticky for the puddle, boomerang for
 * the bouncer) it is never given less than that one had, so switching the arm on never weakens a launcher.
 */

/** Darts that each take a creature of their own and home on it hard. */
export const SEEKER = {
  /** Darts by stage (3, then 4, then 5): never fewer than the triple's fan they stand in for (3, 3, 5, 5). */
  countByStage: [3, 4, 5, 5],
  maxCount: 5,
  /** The darts leave this far apart, ms (a quick ripple, not one clump). */
  gapMs: 45,
  /** How fast a dart turns onto its creature, rad/s (a plain bolt's homing is 5 at full assist). */
  turnRadS: 9,
  /** A dart hunting a creature may fly this many times its aimed way before it gives up and lands. */
  chaseMul: 1.6,
  /**
   * A dart whose creature is popped before it arrives (a Chain Splash often has it) takes the nearest
   * other creature within this turn of its heading, rad, and within its way left; else it flies on plain.
   */
  retargetAheadRad: 1.1,
  /** From this stage each dart splashes as the triple's bombs did, px before growth. */
  splashStage: 3,
  splashPx: 45,
} as const;

/** The shot burrows, and a column of water erupts up from where it went in. */
export const GEYSER = {
  /** The column erupts this long after the shot lands, ms. */
  delayMs: 250,
  /** Its width, px, and how long it stands by stage, s. */
  widthPx: 70,
  secondsByStage: [1.2, 1.6, 2.0, 2.0],
  /** Columns by stage (a catalogue row's count wins when higher), this far apart, px. */
  columnsByStage: [1, 1, 1, 3],
  maxColumns: 3,
  spacingPx: 110,
  /** What stands in a column is hit at most once in this long, s (a creature pops at its first). */
  tickS: 0.35,
  /** How long a column takes to rise to the top, and to sink away, s. */
  riseS: 0.12,
  sinkS: 0.2,
  /** Columns that may stand at once (two geysers of three), half on a slow phone. */
  pool: 6,
} as const;

/** A blob that stays where it lands, catches what touches it, and pops on them all at once. */
export const STICKY = {
  /** It stays and pulses this long, s, then pops. */
  stickS: 1.8,
  /** What touches this many px round it is caught (grown as a splash is, never under the puddle's reach). */
  catchPx: 70,
  /** It lands on a creature (and rides along) when the creature's body is this close to where it lands, px. */
  rideSlackPx: 18,
  /** Its pulse, a second, and how much it swells. */
  pulseHz: 2.4,
  pulse: 0.08,
  /** It holds at most this many at once (each wears a dab of goo until the pop). */
  maxCaught: 12,
  /** Blobs that may stick at once, and dabs of goo, half on a slow phone. */
  pool: 4,
  dabs: 16,
} as const;

/** Out to the aimed spot on one side and back to the launcher on the other, through everything. */
export const BOOMERANG = {
  /** The whole way out and back, ms. */
  flightMs: 900,
  /**
   * Its loop is a D on its back: up one side, straight across the aimed spot (the D's flat side) and
   * down the other side into Granny's hands (its round side). Each side stands this share of half the
   * way out from the throw's line, held between `minWidePx` (a short desk throw still reads as a loop)
   * and `maxWidePx` (a long phone throw still fits the screen); `flatness` squares the top's corners.
   */
  widthShare: 0.75,
  minWidePx: 100,
  maxWidePx: 130,
  flatness: 4,
  /** The loop is measured (and the preview's dots laid) in this many straight pieces. */
  pieces: 48,
  /** It is given this many times its loop's length as its way, so it never runs short before home. */
  leftMul: 2,
  /** A spinning boomerang hits this much wider than its body. */
  reachMul: 1.4,
  /** It turns this many times on the way. */
  spins: 6,
  /** Caught back at the launcher: this much gold (the scene scales it as it scales every pay). */
  catchGold: 6,
} as const;
