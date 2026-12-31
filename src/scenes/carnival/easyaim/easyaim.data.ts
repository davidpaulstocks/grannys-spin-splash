/**
 * Every number of the easy aim for a finger (docs/AIM_EASE_2026-12-31.md). The owner's sons, iPhone Safari upright: swiping down to
 * launch, they shot "extremely to the left or right"; a tap or a slight pullback should go straight up, a swipe turn gently.
 * Touch only: a mouse is never changed.
 */

/** The kill switch: false (or `?easyaim=0` in a test build) and a finger's angle and tap are as before. */
export const EASY_AIM_ON = true;
export const EASY_AIM_PARAM = 'easyaim';

export const EASY_AIM = {
  /** The widest turn from straight up, rad (about 38 and 41 degrees). */
  maxRad: { upright: 0.66, sideways: 0.72 },
  /** The pull (share of the full pull) under which a shot goes straight up, and where the turn is fully let in. */
  straightBelow: 0.25,
  fullTurnAt: 0.6,
  /** The straight-up pull is never under this many CSS px (about a centimetre: a full pull can be short where the finger starts low), and the turn is let in over at least as much again. */
  straightMinCssPx: 60,
  /** The sideways drift (share of the pull's length) that is ignored, and the share at which the turn is at its widest. */
  driftDead: 0.14,
  driftFull: 0.85,
  /** A tap this near the launcher's muzzle (CSS px) goes straight up instead of to the spot touched. */
  tapOnLauncherCssPx: 70,
  /** A straight-up tap aims this share of the way from the muzzle to the top of the view. */
  tapUpShare: 0.45,
} as const;
