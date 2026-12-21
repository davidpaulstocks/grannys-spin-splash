/**
 * cast/'s own numbers (lane 3). The contract's numbers (`SOAK_S`, `SOAK_REACH`, `BACK_POP`, the
 * bloom) are in `restore.data.ts`; these are the ones only the cast uses.
 */

import type { CastSize } from '../restore.types';

/**
 * Which size each seat is, by its line-up index (repeating). The first seats are small so the first
 * musician of the first place comes back in a few seconds; large ones come later.
 */
export const SIZE_PATTERN: readonly CastSize[] = [
  'small',
  'medium',
  'small',
  'medium',
  'large',
  'small',
  'medium',
  'large',
  'medium',
  'small',
  'large',
  'medium',
];

/** A seat's drawn and hit size against the plain spinner's, by size. */
export const SIZE_SCALE: Readonly<Record<CastSize, number>> = {
  small: 0.92,
  medium: 1,
  large: 1.1,
};

/** The faded look: the pale disc's dashes, its ink outline and faint rim, its alpha and the reference radius it is baked at, px. */
export const FADED_DISC = {
  refRadiusPx: 64,
  dashes: 18,
  outlinePx: 5,
  discAlpha: 0.95,
  rimPx: 8,
  rimAlpha: 0.22,
} as const;

/** The sketch of an instrument's picture is made this many px square (shown at the mount's picture size). */
export const SKETCH_SIDE_PX = 160;

/** Texture keys of the faded look. */
export const FADED_DISC_KEY = 'restore_faded_disc';
export const SKETCH_KEY_PREFIX = 'restore_faded_sketch_';

/** The squash of a return: the spinner shrinks to this scale before the pop. */
export const POP_SQUASH_SCALE = 0.88;
/** The share of the settle spent rising from the squash to the pop's peak; the rest eases back to 1. */
export const POP_RISE_SHARE = 0.25;
/** A back musician that water lands on swells by this much (a thank-you pulse). */
export const BACK_TOUCH_PULSE = 0.45;

/** A seat is at least this many px across on a phone, and an upright phone's top this many px are kept clear (FINAL_STRATEGY 2.8). */
export const MIN_SEAT_DIAMETER_PX = 96;
export const UPRIGHT_TOP_CLEAR_PX = 56;
/** Sideways the seats are lifted toward this many px across where the neighbours allow (it is the design box: half as many screen px at Poki's smallest size). */
export const MIN_SEAT_DIAMETER_SIDEWAYS_PX = 72;
/** The rig's floor circle (BarrelRig.floor): its share of the rig's height. 0.55 is the foreshortening floor, 1.15 the reach. */
export const RIG_FLOOR_SHARE = 0.55 * 1.15;

/** A cage of at least this tall stands on the ground line (the Show's bar strip), this far above it; the wall ends this far over the cage's top (px). */
export const CAGE_MIN_HEIGHT_PX = 170;
export const CAGE_FOOT_GAP_PX = 4;
export const CAGE_WALL_GAP_PX = 4;
/** The wall is never squeezed lower than this to make room (px). */
export const MIN_WALL_HEIGHT_PX = 200;
/** Lifting seats to a phone's minimum: the clear gap kept between two seats, px, and the most any seat grows. */
export const LIFT_GAP_PX = 6;
export const LIFT_MAX = 1.6;
/** Passes of giving back extra size where two lifted seats crowd. */
export const LIFT_PASSES = 6;

/** Below this alpha a layer is not drawn at all. */
export const VISIBLE_ALPHA = 0.01;
