/**
 * How the game draws the new launcher art (docs/LAUNCHER_PIPELINE.md): the numbers to tune by eye,
 * read by `newArtRules.ts` and the pieces that draw a launcher in play and in the collection.
 */

/** How strongly the pull squashes, widens and draws back a rig picture: 1 each is how every old picture moves. */
export interface PoseScale {
  readonly squash: number;
  readonly widen: number;
  readonly back: number;
}

/** A picture the code alone moves (every old launcher, a new one painted at rest only). */
export const FULL_POSE: PoseScale = { squash: 1, widen: 1, back: 1 };

/**
 * A launcher painted in three frames: the painted drawn frame already shows the prongs, the spring or
 * the arm working, so the code squashes and widens the whole picture only a touch; it is still drawn
 * back toward the hands with the pull, which is the hands' own movement.
 */
export const PAINTED_POSE: PoseScale = { squash: 0.25, widen: 0.2, back: 1 };

/** The shot sitting in a bandless launcher's cup, nozzle or muzzle, against the balloon in a band's pouch. */
export const SEATED_SHOT = 0.85;

/**
 * A launcher of the new art never sinks more than this share of its height below the screen's bottom
 * edge. Sideways the rig sinks 96 px (`RIG_LIFT_PX_WIDE`), which hid a third of a pocket launcher and
 * with it the painted hands; at this share the hands show and its top stands where today's did.
 */
export const HIDE_MAX = 0.2;
