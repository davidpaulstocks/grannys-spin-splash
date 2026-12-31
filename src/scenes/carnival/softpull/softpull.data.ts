/**
 * Soft pull for a finger (Poki phone playtest of 31b, problem 4: players pulled to full power nearly every time, power thirds 5/4/59):
 * the full pull is a comfortable thumb stroke (not the whole room under the launcher) and the pull-to-power curve is generous early,
 * so a short-to-mid pull (about half) already lands in the middle of the garden and only a full stroke reaches the back fence.
 * Touch only: a mouse is never changed. Tap-to-throw and the first-throw lesson are untouched.
 */

/** The kill switch: false (or `?softpull=0` in a test-link build) and a finger's pull is exactly as before. */
export const SOFT_PULL_ON = true;
export const SOFT_PULL_PARAM = 'softpull';

export const SOFT_PULL = {
  /** The full pull for a finger, CSS px (about 3 cm): it was whatever room there was under the thumb, up to about 220 CSS px. */
  fullCssPx: 180,
  /** Power from the pull's share: `share ^ curve` (below 1 spends the middle of the range early; 1 is linear, the old finger curve). */
  curve: 0.55,
} as const;
