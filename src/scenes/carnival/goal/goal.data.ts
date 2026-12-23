/**
 * Every number of the picture-only answer to "why am I fighting?" (the owner, 2026-12-23): the caged
 * singer calls for help as each wave begins, every creature splashed sends a spark to the cage, and the
 * one big padlock the sparks fly to fills with gold, a gem set at each milestone, until it springs open
 * and bursts at the climax. No words.
 */

/** The one big padlock: its gold fill rises through the fight, three steps with a gem set at each milestone. */
export const SLOTS = {
  /**
   * The gold's alpha over the padlock: the painted Gold lies exactly over the painted Dull, so it is
   * whole; a gold tint of the old picture (when the painted set is not loaded) lets a little through.
   * And how fast the gold rises toward its share (per second).
   */
  paintedAlpha: 1,
  fillAlpha: 0.88,
  riseRate: 1.6,
  /** A spark landing swells the filling padlock by this and it settles over `pulseMs`. */
  pulse: 0.22,
  pulseMs: 240,
  /** Over the creatures. */
  depth: 13,
} as const;

/**
 * The premium padlock (docs/PADLOCK_ART.md): the gems set at the milestones, the bright line riding the
 * rising gold, the beat it stands open and its burst into six pieces. Sizes are shares of the padlock's
 * own height as drawn; the pictures' measurements are in `padlockArt.data.ts` (generated).
 */
export const PADLOCK = {
  /** A gem set at a milestone pops in over `gemPopMs`: from `gemPopFrom` of its size, past `gemPopPeak`, settling at 1. */
  gemPopMs: 280,
  gemPopFrom: 0.3,
  gemPopPeak: 1.45,
  /** The peak comes this share of the way through the pop. */
  gemPopTurn: 0.4,
  /**
   * The light on the top of the rising gold, inside it: a thin bright line over a wider faint glow (each
   * band's height and alpha), so the gold's level reads as a shine, not a stripe; none this near empty or full.
   */
  edge: [
    { band: 0.016, alpha: 0.55 },
    { band: 0.045, alpha: 0.2 },
  ],
  edgeMin: 0.02,
  /** The last padlock stands Open this long before it bursts, ms, and swells by `openJolt` as it springs. */
  openMs: 240,
  openJolt: 1.3,
  /** Over the cage's own flying pieces (`rig/DramaRig`, depth 50). */
  breakDepth: 52,
} as const;

/** The burst of the last padlock: how its six pieces (and the gems set in it) fly. */
export const BURST = {
  /** How long the pieces fly, ms, and when they begin to fade (share of the flight). */
  ms: 900,
  fadeFrom: 0.55,
  /**
   * Over the flight a piece goes this far outward from the padlock's middle, is thrown this far up and
   * falls this far (shares of the padlock's height); its outward throw counts this much up or down (a
   * burst throws sideways more than down, so every piece goes up first).
   */
  reach: 1.1,
  lift: 0.9,
  fall: 2.2,
  vertical: 0.5,
  /** Each piece goes a little more or less far than the next (share), and spins up to this many degrees (none on a slow phone). */
  reachSpread: 0.3,
  spinDeg: 320,
  /** The gems are thrown higher, and spin less. */
  gemLift: 1.5,
  gemSpin: 0.4,
} as const;

/** The sparks from a splashed creature to the cage. */
export const SPARKS = {
  /** At most this many in flight (a chain's burst sends one each until they run out). */
  cap: 12,
  flightMs: 420,
  /** They arc this far up off the straight line, px, and shrink to this share of their size. */
  arcPx: 70,
  endScale: 0.45,
  sizePx: 22,
  depth: 31,
} as const;

/** The call for help: as each wave begins, and once the cage has landed in its corner. */
export const CALL = {
  /** How long the singer pleads (the cage steps forward, it trembles, tears fly), ms. */
  ms: 1100,
  /** How hard it trembles (`ArcStage.setCower`), and the tears: how many, how soon, how far. */
  cower: 1,
  tears: 2,
  tearEveryMs: 200,
  tearPower: 0.6,
  /** The cage rattles this many px while the singer calls. */
  rattlePx: 6,
  /** No two calls closer than this, ms. */
  minGapMs: 6000,
} as const;
