/**
 * Every number of the carnival's jeopardy (docs/CARNIVAL_JEOPARDY_DESIGN.md): hearts, mercy, the
 * knock-out, heart balloons and the boss's aimed bombs by world. Danger is Heat Orange and Ink;
 * a heart is red with a white glint.
 */

export const HEALTH = {
  /** Whole hearts; the gentle slot is a fourth. */
  hearts: 3,
  gentleHearts: 4,
  /** A new world tops Granny up to at least this many. */
  arrivalFloor: 2,
  /** Invincible (and blinking) after a hit, ms. */
  mercyMs: 1500,
} as const;

/** Granny's hit zone: a bomb landing within this of her hands hurts, px. */
export const GRANNY_HIT_RADIUS_PX = 70;
/** A planned aimed bomb lands this far (at most) from her centre, px. */
export const AIM_JITTER_PX = 30;
/** A bomb that is not aimed lands at least this far from her, px. */
export const WIDE_MIN_PX = 190;

export const KNOCK_OUT = {
  /** The splat and slow motion before the card, ms. */
  splatMs: 600,
  /** The free retry presses itself after this long, ms. */
  autoRetryMs: 5000,
  /** Share of the counter that spills (inside the round's loss cap), and how long the bubbles float, ms. */
  spillShare: 0.1,
  spillMs: 4000,
  spillBubbles: 6,
  /** The rewarded revive is offered only after this much live play in the session, ms. */
  adAfterRunMs: 60000,
  /** The retried boss phase has its bombs this much slower. */
  retrySlow: 0.8,
  /** Heart-lost-to-card: the world is held still for this long beyond the card (re-armed each frame). */
  holdMs: 120,
} as const;

/** What the boss's bombs do in a world. `aimed` is the number aimed at Granny per attack, by boss phase. */
export interface WorldTier {
  /** The last world number (1-based) this tier covers. */
  readonly upTo: number;
  /** Seconds of warning an aimed bomb gives before it reaches the play line. */
  readonly telegraphS: number;
  /** Bomb speed against the plain one. */
  readonly speed: number;
  readonly aimed: readonly [number, number, number];
}

export const WORLD_TIERS: readonly WorldTier[] = [
  { upTo: 1, telegraphS: 1.4, speed: 0.7, aimed: [0, 1, 1] },
  { upTo: 3, telegraphS: 1.2, speed: 0.8, aimed: [1, 1, 1] },
  { upTo: 8, telegraphS: 1.05, speed: 0.9, aimed: [1, 1, 1] },
  { upTo: 16, telegraphS: 0.9, speed: 1.0, aimed: [1, 1, 2] },
  { upTo: 25, telegraphS: 0.8, speed: 1.1, aimed: [1, 2, 2] },
];

/** Warning is never shorter than this, s, whatever the tier or gentle mode says. */
export const MIN_TELEGRAPH_S = 0.75;
/** An aimed bomb below the play line moves this many times faster (the decision is made above it). */
export const FAST_BELOW_LINE = 3;
/** A bomb shot down in its last stretch above the line is a "Phew!": this many seconds, and its pay multiple. */
export const PHEW_S = 0.4;
export const PHEW_PAY = 2;
export const PHEW_SLOW_MS = 150;

/** Gentle mode (silent help): when it turns on and what it does. */
export const GENTLE = {
  koInWorld: 2,
  koInFirstWorld: 1,
  hitsInWindow: 3,
  hitsWindowMs: 20000,
  speed: 0.75,
  telegraph: 1.3,
  intervals: 0.7,
} as const;

/** Heart balloons: the rubber band. Intervals in ms. */
export const HEART = {
  /** About one every this long at 2 hearts, jittered from `midLowMs` to `midHighMs`. */
  midLowMs: 28000,
  midHighMs: 42000,
  /** At 1 heart: the first this long after dropping there, then about every `lowEveryMs`. */
  lowFirstMs: 2500,
  lowEveryMs: 15000,
  /** Size px and rise speed px/s; at 1 heart it is bigger, slower and stays longer. */
  sizePx: 130,
  speed: 90,
  lowSize: 1.2,
  lowSlow: 0.7,
  lowStay: 1.5,
  /** Hit radius share of its size. */
  hitShare: 0.5,
  /** Its pay when shot (splash everything), gold. */
  gold: 6,
} as const;

/** Funnel buckets of a knock-out by world number (1-based). */
export const KO_BUCKETS = [
  { upTo: 1, name: 'w1' },
  { upTo: 2, name: 'w2' },
  { upTo: 5, name: 'w3-5' },
  { upTo: 12, name: 'w6-12' },
  { upTo: 99, name: 'w13' },
] as const;
