/**
 * The sizes of the markers a place wears on the map (pure numbers, so the layout can keep clear of
 * them and be unit-tested without Phaser). The painted landmark is the place: these are small
 * markers over it.
 */

/** A place's round tap area, logical px across, centred on its point. */
export const PLACE_SIZE = 150;
/** The ring around the next or selected place, outer size. */
export const RING_SIZE = 176;
/** The pill of three stars under an open place: its size and how far below the point it is centred. */
export const PILL_WIDTH = 104;
export const PILL_HEIGHT = 36;
export const PILL_DROP = 86;
/** The padlock badge on a locked place. */
export const LOCK_SIZE = 60;
/** From a place's point to the bottom edge of its pill. */
export const PILL_BOTTOM = PILL_DROP + PILL_HEIGHT / 2;
