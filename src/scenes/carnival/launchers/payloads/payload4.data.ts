/**
 * Every number of the six phase-3 payloads behind the `pay` arm (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md
 * section 3.5): rain, pinball, wave, bola, freeze and vortex. Starting values for tuning; the rules that
 * read them are pure and unit-tested. Stages are the code's (0 to 3): "3 (4, 5 by stage)" is 3, 4, 5, 5.
 * Each is never given less than the payload it stood in for (puddle, bouncer, wide, piercer, puddle,
 * wide), and the ladder floor lifts any the model still finds short.
 */

/**
 * A lobbed payload (a geyser, a sticky blob, a rain cloud, a wave, a freeze, a vortex) flies over
 * everything until it is this close to where it was aimed and lands on the spot; there it meets what it
 * was aimed at (a creature, the boss's weak point, a bomb, the cage, a fixture), so none of them is out
 * of its reach. Less than the gap between two creatures in a crowd less a hit's reach, so the one in
 * front of the aimed one is flown over.
 */
export const LOB = { descentPx: 24 } as const;

/** A cloud parks over the aimed spot and rains on a column for a while, drifting toward the nearest creature. */
export const RAIN = {
  /** Its column's width, px (the same at every stage), and how long it rains, s. */
  widthPx: 120,
  seconds: 3,
  /** Its rain falls from the cloud this fast, px/s: what is lower is wet a moment later. */
  fallPxS: 520,
  /** The cloud parks this far above the aimed spot (never above the field's top), and the rain reaches this far below it, px. */
  cloudLiftPx: 170,
  belowPx: 40,
  /** It drifts toward the nearest creature not yet rained on at this speed, px/s. */
  driftPxS: 80,
  /** Clouds at once (half on a slow phone): enough for each to rain its whole time at its reload. What stands in the rain is hit at most once in the geyser's tick. */
  pool: 6,
} as const;

/** A ball that bounces off the screen's sides and top (and the play line), ringing, passing through what it meets. */
export const PINBALL = {
  bouncesByStage: [3, 4, 5, 5],
  maxBounces: 6,
  /** Its speed, px/s, the same every throw (a pinball is a pinball). */
  speedPxS: 1500,
  /** It bounces this far inside the field's sides and top, px. */
  padPx: 18,
  /** Its way at the throw, px: far enough for every bounce in a tall phone's field; it ends at the wall after its last. */
  wayPx: 8000,
  /** How far from the eye it looks all the way (it is not lobbed), 0 near to 1 far. */
  depth: 0.35,
} as const;

/** A wave rises at the aimed height and sweeps the whole row both ways. */
export const WAVE = {
  /** The band it sweeps, px tall (grown as a splash is). */
  bandPx: 90,
  speedPxS: 1400,
  /** Waves at once. */
  pool: 2,
} as const;

/** Two balloons on a spinning water-rope: a wide bar that passes through things and wraps a big one. */
export const BOLA = {
  /** The bar's width by stage, px. */
  barByStage: [160, 200, 240, 240],
  /** It passes through this many things (then the next ends it). */
  pierce: 3,
  /**
   * A big one is wrapped: a boss, a giant, or a hit circle at least this big, px (a mop's is 71: most
   * creatures are 46 to 71, and a one-hit creature wrapped would be gone before the rope came round);
   * two more hits, this far apart, s.
   */
  bigRadiusPx: 110,
  wrapHits: 2,
  wrapGapS: 0.25,
  /** From this stage every thing it meets takes a small splash, as the piercer's did, px before growth. */
  splashStage: 2,
  splashPx: 50,
  /** Its spin, rad/s; bars drawn at once. */
  spinRadS: 12,
  pool: 4,
} as const;

/** The splash freezes creatures under an ice cube; the next hit shatters one into shards for double gold. */
export const FREEZE = {
  /** How long a creature stays frozen, s. */
  seconds: 1.5,
  /** Its reach, px before growth (the puddle's it stood in for). */
  radiusPx: 80,
  /** A shattered one's shards hit its neighbours this far round, px. */
  shardPx: 110,
  /** Ice cubes and shards at once (half on a slow phone). */
  cubes: 14,
  shards: 18,
} as const;

/** A whirl pulls the creatures near it to its centre, then bursts on the clump. */
export const VORTEX = {
  /** What is within this many px is pulled (the same at every stage), for this long, s. */
  radiusPx: 200,
  seconds: 1.4,
  /** How close to the centre the pull brings them (1 would stack them on it). */
  pullShare: 0.8,
  /** The burst hits everything this far round the centre too, px. */
  burstPx: 90,
  /** Whirls at once (half on a slow phone); a whirl more bursts the oldest at once. */
  pool: 3,
} as const;
