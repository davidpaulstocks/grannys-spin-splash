/** Every number of leader/ (lane 5): the cage's place and size, the beats' timings and the little extras. */

/** The cage: at least `minHeight` px tall, on the ground line, left of centre; the blaster's stand beside it. */
export const LEADER_CAGE = {
  /** The cage's height, px (never under 170). */
  height: 190,
  /** Sideways: the cage's middle this far left of the screen's middle, px. */
  offsetX: 360,
  /** Upright: the same, px. */
  offsetXUpright: 245,
  /** Sideways: the ground line's gap above the screen's bottom edge, px. */
  groundGap: 24,
  /** Upright: the same (the bottom 40 px stay clear for the browser's bars), px. */
  groundGapUpright: 52,
  /** The blaster's stand stands this far right of the cage's right edge, px. */
  standGap: 70,
} as const;

/** The leader's leap: where it lands, as a distance left of the screen's middle (sideways, upright), px. */
export const LEAP_LAND_OFFSET = { sideways: 240, upright: 250 } as const;

/** The leader's colour is set in steps of this many acts (of three) as water soaks it, so the fade is not retargeted every frame. */
export const COLOUR_STEP = 0.1;

/** The padlock beat. */
export const PADLOCK_BEAT = {
  /** The last padlock is the big one (a bigger comet, swell and burst). */
  bigIndex: 2,
  /** Where a spark starts when no musician is named: this far above the cage's middle, px. */
  fallbackLift: 220,
} as const;

/** Water that lands on a locked cage only rattles it, and no more often than this, ms. */
export const LOCKED_RATTLE_GAP_MS = 900;
export const LOCKED_RATTLE = { times: 1, degrees: 2.4 } as const;

/** Soaking the open cage makes the leader wobble a little when it takes a new tenth of its colour: size in degrees. */
export const SOAK_WOBBLE_DEG = 2;

/** The sniffle: a small shiver of the cage and one tear. */
export const SNIFFLE = {
  times: 1,
  degrees: 1.6,
  /** Where the tear starts, as shares of the leader's height up and of the cage's width across. */
  headShare: 0.78,
  sideShare: 0.14,
  fallPx: 34,
  ms: 900,
  radius: 5,
  colour: 0x6fc4ee,
} as const;

/** The fallback beat when the music is not running: one beat is this long, ms. */
export const BEAT_FALLBACK_MS = 520;

/** The leap's landing: the burst of shards and its size. */
export const LANDING = { shards: 10, shardSpeedShare: 0.6, ringShare: 0.6 } as const;

/** The leader's own gold (padlock spark's fallback source) and the baked tear's key. */
export const TEAR_KEY = 'restore_leader_tear';

/** Boarding the bus: the leader runs to the door in this many ms and shrinks to this height (px) as it climbs aboard. */
export const BOARD = { ms: 700, heightPx: 80 } as const;
