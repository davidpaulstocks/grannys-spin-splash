/**
 * Every number of the four payloads built behind the `pay` arm (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md
 * section 3.5): the volley, the cluster, the roller and the mega, and the rule that slow engines hit
 * wide (section 3.3). Starting values for tuning; the rules that read them are pure and unit-tested.
 */

import type { PayloadId } from '../catalog.types';
import { QUICK_LOBS_ON, ROLLER_QUICK_SPEED_PX_S } from '../flight/flight.data';

/** Five balloons (six, seven, nine by stage) leave this far apart and land in a row this far apart. */
export const VOLLEY = {
  countByStage: [5, 6, 7, 9],
  gapMs: 70,
  spacingPx: 70,
  /** The most balloons one volley throws (a catalogue row's count is held to it). */
  maxCount: 9,
  /**
   * From this stage each balloon splashes this much (grown as a splash is), as the triple's bombs do
   * at the same stage: the volley a triple launcher becomes is never weaker in kind than it was.
   */
  splashStage: 3,
  splashPx: 45,
} as const;

/** One balloon that bursts where it lands into bomblets that hop outward, each a small splash. */
export const CLUSTER = {
  countByStage: [5, 6, 8, 10],
  maxCount: 10,
  hopMinPx: 150,
  hopMaxPx: 220,
  /** A bomblet's hop takes this long, ms, and rises this share of its length at the top. */
  hopMs: 260,
  hopArc: 0.22,
  /** Each bomblet's splash radius, px (grown by the stage as a splash is). */
  bombletSplashPx: 46,
  /** A bomblet is drawn this much smaller than the bomb it came from. */
  bombletScale: 0.5,
  /** Its small splash ring lasts this long, s. */
  ringLifeS: 0.32,
  /** Bomblets may be in flight at once (two bursts' worth), and rings shown (half on a slow phone). */
  pool: 20,
  rings: 10,
  /** A bomblet never lands closer than this to the view's edge or below the play line, px. */
  edgePadPx: 24,
} as const;

/** The roller lands a third of the way, then rolls up the aim line to the aimed point and on past it. */
export const ROLLER = {
  touchShare: 1 / 3,
  pastPx: 120,
  speedPxS: QUICK_LOBS_ON ? ROLLER_QUICK_SPEED_PX_S : 700,
  /** It bowls through everything within this many times its width while rolling. */
  widthMul: 1.8,
  /** The small splash where it stops, px (grown by the stage as a splash is). */
  endSplashPx: 55,
  /**
   * From this stage every thing it bowls takes a small splash too, as a piercer's hits do at the same
   * stage (a roller is never weaker in kind than the piercer it stood in for).
   */
  bowlStage: 2,
  bowlSplashPx: 50,
  /** A wet patch is left every this many px of the roll, fading over this long (none on a slow phone). */
  patchGapPx: 90,
  patchLifeS: 1.2,
  patches: 8,
  patchAlpha: 0.55,
  /** Its body turns this many radians a px rolled, against its drawn radius (a ball rolling). */
  spinPerPx: 1,
} as const;

/** One huge balloon that hangs in the air and comes down on a marker: the biggest splash and thump. */
export const MEGA = {
  /** The radius cap for a mega's splash, px (every other payload's is `GROWTH.radiusCapPx`). */
  capPx: 320,
  /** From this stage an aftershock ring this many times as wide follows this long after. */
  aftershockStage: 2,
  aftershockMul: 1.35,
  aftershockMs: 180,
  /** The thump of the aftershock against the landing's. */
  aftershockShake: 0.5,
  /** The marker on the ground starts this many times the splash and tightens to it as the balloon falls. */
  markerStartMul: 1.3,
  markerAlpha: 1,
  markerDashes: 22,
  /** The target on the spot itself (the reticle's look), px, starting this many times as wide. */
  centrePx: 34,
  centreStartMul: 2.2,
  /** The shadow under it grows from this share of the splash to `shadowEnd` as it falls. */
  shadowStart: 0.15,
  shadowEnd: 0.55,
  shadowAlpha: 0.55,
  /**
   * It hangs high over everything and touches only what is in the last of its way (it comes down on
   * its marker), px; so it reaches a boss's weak point that stands on the marker.
   */
  descentPx: 90,
  /** The balloon is drawn this much bigger than its hit size alone would draw it (it is huge). */
  drawMul: 1.4,
} as const;

/** Slow engines hit wide (section 3.3): a beat over this, ms, and a payload not already an area one... */
export const SLOW_BEAT_MS = 700;
/** ...gets a splash of at least this on its landing, px, grown by the stage and POWER as the bomb's is. */
export const SLOW_SPLASH_PX = 105;

/** Payloads that already hit an area. */
export const AREA_PAYLOADS: readonly PayloadId[] = [
  'wide',
  'mega',
  'volley',
  'cluster',
  'lobber',
  'puddle',
];
/** Payloads that count as an area once they are built (until then the launcher hits wide instead). */
export const AREA_ONCE_BUILT: readonly PayloadId[] = [
  'geyser',
  'wave',
  'rain',
  'freeze',
  'sticky',
  'vortex',
];
/**
 * Payloads that never need a slow engine's splash once built (with the arm on): a seeker's darts each
 * take a creature of their own, a boomerang ends in Granny's hands, and a rapid walks a line (round 3).
 */
export const SURE_ONCE_BUILT: readonly PayloadId[] = ['seeker', 'boomerang', 'rapid'];

/** The landing rings the preview shows at most (a volley of nine has eight beside the reticle). */
export const PAY_PREVIEW_RINGS = 10;
