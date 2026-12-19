/** The painted hint hand (public/sprites/ui/hint_hand.webp): its size and where its fingertip is. */

/** The picture's pixel size. */
export const HAND_PIXELS = { width: 171, height: 360 } as const;
/**
 * The fingertip as a share of the picture, measured from the alpha: the tip of the raised finger is
 * at the top edge (row 0) and its centre column is 50.5 of 171 pixels. The point sits a hair inside
 * the outline so the fingertip, not the nail's edge, lands on the target.
 */
export const HAND_TIP = { x: 0.295, y: 0.012 } as const;
/** The hand's height on screen before any scale, px. */
export const HAND_DISPLAY_HEIGHT = 124;
