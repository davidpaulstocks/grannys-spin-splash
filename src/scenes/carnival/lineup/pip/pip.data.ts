/**
 * Every number of the Line-Up badge in the HUD (`PipBadge`, `pipArt`, `pipRules`): the launcher Granny
 * holds, on a cream face in a gold rim with a navy outline, two collectible cards fanned behind it
 * (her collection), and a gold ring that fills round it while it is held. Sizes are logical px at the
 * portrait face (`FACE`); the badge is shown scaled to the HUD's face size (`hud.data` collection).
 */

/** The face's diameter the art is baked at (the portrait face). */
export const FACE = 84;
/** The baked base's half size (room for the cards peeking out and the shadow). */
export const BASE_HALF = 66;
/** The share of the face the launcher's picture spans (by its longer side for a card, its width for a side picture). */
export const PICTURE_SHARE = 0.9;
/** The hold ring: its radius past the face's edge, its thickness, and how many baked segments make it. */
export const RING = { outPx: 13, px: 9, trackPx: 13, segments: 24 } as const;
/** A launcher newly in her hands: the gold sparkle and soft halo last this long, ms, or until the Line-Up opens. */
export const NEW_MS = 9000;
/** The sparkle's twinkle (one beat, ms) and the halo's breath (one beat, ms). */
export const TWINKLE_MS = 520;
export const HALO_MS = 900;
/** While held the badge swells to this; an old launcher landing in it swells it to `PULSE_SCALE` and back. */
export const HOLD_SWELL = 0.12;
export const PULSE_SCALE = 1.22;
export const PULSE_MS = 340;
/**
 * The painted hand that shows a new player how to open the Line-Up, once ever (`teachDone` key): it
 * waits until she owns two launchers and the badge has been calm this long, then presses and holds
 * the badge twice while the ring fills, and leaves.
 */
export const HAND = {
  teachKey: 'lineup-hold',
  ownedAtLeast: 2,
  calmMs: 2500,
  /** One cycle: reach in, press and hold (the ring fills), lift, rest. */
  reachMs: 320,
  holdMs: 700,
  liftMs: 280,
  restMs: 360,
  cycles: 2,
  /** How far below the fingertip rests before it presses, logical px. */
  reachPx: 34,
} as const;
