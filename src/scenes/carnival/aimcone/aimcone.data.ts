/**
 * The aim cone (the owner: "very easy to send it to the bottom left or bottom right corner... you should mostly be aiming
 * forwards and top left, top right"). A pull's angle used to reach 74 degrees from straight up, a shot nearly sideways that
 * ran to the floor corners; now it stops at the cone's edge, and the angle eases in so the middle is fine and the edges need
 * a deliberate drag.
 */

/** The kill switch: false and the angle is as before. `?aimcone=0` does the same in a test-link build. */
export const AIMCONE_ON = true;
export const AIMCONE_PARAM = 'aimcone';

export const AIMCONE = {
  /** The widest turn from straight up, rad: about 47 degrees on an upright phone, 57 sideways (the top corners are about 30 and 48 from the muzzle). */
  maxRad: { upright: 0.82, sideways: 1.0 },
  /** The curve of the turn against the sideways drag (the old 1.5; higher is gentler near straight up). */
  curve: 1.8,
} as const;
