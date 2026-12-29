/**
 * How the game draws the new launcher art (docs/LAUNCHER_PIPELINE.md): the numbers to tune by eye,
 * read by `newArtRules.ts`, `rig/restFit.ts`, `rig/armSwingRules.ts` and the pieces that draw a
 * launcher in play and in the collection.
 */

import { RIG_MAX_TURN, RIG_MIN_FORESHORTEN } from '../../../show/rig/rigRules';
import type { ScaleClass } from '../catalog.types';

/**
 * How strongly the pull squashes, widens and draws back a rig picture, and how hard the release
 * lunges it forward (`kick`): 1 each is how every old picture moves.
 */
export interface PoseScale {
  readonly squash: number;
  readonly widen: number;
  readonly back: number;
  readonly kick: number;
}

/** A picture the code alone moves (every old launcher, a new one painted at rest only). */
export const FULL_POSE: PoseScale = { squash: 1, widen: 1, back: 1, kick: 1 };

/**
 * A launcher painted in three frames: the painted drawn frame already shows the prongs, the spring or
 * the arm working, so the code squashes and widens the whole picture only a touch; it is still drawn
 * back toward the hands with the pull, which is the hands' own movement.
 */
export const PAINTED_POSE: PoseScale = { squash: 0.25, widen: 0.2, back: 1, kick: 1 };

/**
 * A machine with no hands on it (classes 5 and 6, worked by a tiny Granny): its arm does the moving,
 * so the body stays still but for a small jolt when it lets go.
 */
export const GIANT_POSE: PoseScale = { squash: 0.08, widen: 0.05, back: 0.25, kick: 0.3 };

/**
 * How a rig follows the aim: the share of the turn toward it it takes, the most it turns (radians),
 * the share of the sideways slide, and the least share of its height a near aim draws it at (the
 * barrel's perspective; 1 never shrinks it).
 */
export interface RigMotion {
  readonly turn: number;
  readonly maxTurn: number;
  readonly slide: number;
  readonly foreshorten: number;
}

/** Every old launcher, and every blaster outside the Carnival: as the rig always moved. */
export const TODAYS_MOTION: RigMotion = {
  turn: 1,
  maxTurn: RIG_MAX_TURN,
  slide: 1,
  foreshorten: RIG_MIN_FORESHORTEN,
};

/** In the Carnival a short throw never draws the launcher at half its size: that read as a glitch. */
export const HAND_MOTION: RigMotion = { ...TODAYS_MOTION, foreshorten: 0.8 };

/** A launcher of the new art by scale class: up to S3 as today; a launcher on wheels turns less, a house-sized one barely. */
export const CLASS_MOTION: Readonly<Record<ScaleClass, RigMotion>> = {
  1: HAND_MOTION,
  2: HAND_MOTION,
  3: HAND_MOTION,
  4: { turn: 0.6, maxTurn: 0.45, slide: 0.6, foreshorten: 0.8 },
  5: { turn: 0.25, maxTurn: 0.16, slide: 0.3, foreshorten: 1 },
  6: { turn: 0.15, maxTurn: 0.1, slide: 0.2, foreshorten: 1 },
};

/**
 * At rest a launcher of the new art keeps its top under the play line (docs/CARNIVAL_LAUNCHER_
 * COLLECTION_STRATEGY.md section 4.3, check 12): it sinks as far as what must stay in sight allows
 * (the hands, `HIDE_MAX`; a tiny Granny's feet, `feetMarginPx` above the bottom edge), then stands
 * smaller, never under `floor` of its class's height; past that floor it may rise above the line.
 * A launcher whose shot rides its cup also keeps its lowest seat (the drawn frame's, with the pull's
 * draw-back) `seatMargin` of its height above the bottom edge, so the shot is never cut off.
 */
export const REST_FIT = { floor: 0.75, feetMarginPx: 12, seatMargin: 0.08 } as const;

/**
 * A launcher of the new art held in hands never sinks more than this share of its height below the
 * screen's bottom edge. Sideways the rig sinks 96 px (`RIG_LIFT_PX_WIDE`), which hid a third of a
 * pocket launcher and with it the painted hands; at this share the hands show.
 */
export const HIDE_MAX = 0.2;

/**
 * The most of its height a held launcher of each class may hide below the bottom edge: `HIDE_MAX`, but
 * a launcher on wheels (S4) holds its hands on a lever in the bottom fifth of the picture, which hiding a
 * fifth took away (MEGA CANNON showed only fingertips sideways).
 */
export const HIDE_BY_CLASS: Readonly<Record<ScaleClass, number>> = {
  1: HIDE_MAX,
  2: HIDE_MAX,
  3: HIDE_MAX,
  4: 0.06,
  5: HIDE_MAX,
  6: HIDE_MAX,
};

/** The shot sitting in a bandless launcher's cup, nozzle or muzzle, against the balloon in a band's pouch. */
export const SEATED_SHOT = 0.85;

/**
 * The seated shot grows and shrinks with the launcher it sits in: at this rig height (a pocket launcher
 * upright on a phone, px) it is `SEATED_SHOT` of the pouch's balloon; sideways, where the rig stands
 * smaller, it shrinks with it, so it stays in its cup.
 */
export const SEATED_REF_PX = 440;

/** A seated shot's longest side is at most this many times the width of its cup (the kit's `cup`). */
export const CUP_FILL = 1.15;

/**
 * A cup is never taken as narrower than this share of the launcher's width: a pin between two nozzles
 * (the Soaker 3000's measured 0.018) still seats a shot that can be seen. Real cups run 0.196 to 0.676.
 */
export const CUP_MIN = 0.12;

/**
 * A band launcher's pouch shot spans at most this share of the gap between its band's ties at rest:
 * a round painted thing (a snowball) is drawn as wide as its whole picture, and filled the fork.
 */
export const POUCH_FILL = 0.55;

/**
 * A painted projectile is drawn so its longest side spans what the baked body of its shape spans, but
 * a thin one (a dart, a rocket) at least this many body diameters across, so it does not shrink to a
 * sliver in the pouch or in the air.
 */
export const DART_FLOOR = 1.05;

/**
 * A painted projectile keeps this share of the baked bomb's jelly wobble and rock in flight: it is a
 * thing (a rocket, a knitted balloon), not a bag of water, so it barely squashes.
 */
export const PAINTED_WOBBLE = 0.3;

/**
 * A two-part rig's arm (the trebuchets, from the Castle Crasher on): it follows the pull, the far arm
 * picture turning toward the near one's angle and the near one turning in from the far one's, crossing
 * over between `crossFrom` and `crossTo` of the swing (narrow: the two are painted differently, so both
 * showing at once tangles them; they swap almost at once where they lie along the same line). On release it whips back past rest in `whipMs`,
 * by frame c's overshoot (a share of the swing, kept between `overMin` and `overMax`), and settles in
 * a damped wobble over `settleMs` at `wobbleHz` (not on a slow phone, which goes straight to rest).
 */
export const ARM = {
  crossFrom: 0.49,
  crossTo: 0.51,
  overMin: 0.06,
  overMax: 0.3,
  whipMs: 140,
  settleMs: 560,
  wobbleHz: 2.6,
  /**
   * An arm that swings toward the viewer (`mode` "tilt", a trebuchet seen from behind) is foreshortened,
   * not turned: the far picture shrinks along its own axis to `minLen` of its length by the middle of
   * the pull, growing `widen` wider as a beam pointed at you does; the near picture takes over at that
   * length and grows back to as painted by a full pull, swelling a little past it on the way (`nearBack`,
   * an ease-out-back's overshoot: it comes toward us). Past rest after a release the far picture is
   * `overLen` longer per unit of swing (the overshoot shows as a small over-length and its wobble).
   * During a pull it is never held end-on: it follows the pull to `gap` short of the crossing, waits
   * there until the pull is `hold` past the middle (and back again below it), then crosses over in
   * `crossMs`, so the short stub of the crossing only flashes by.
   */
  tilt: {
    minLen: 0.12,
    widen: 0.15,
    nearBack: 1.2,
    overLen: 0.5,
    gap: 0.1,
    hold: 0.04,
    crossMs: 90,
  },
} as const;
