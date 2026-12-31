/**
 * Readable targets (Poki phone playtest of 31b, problem 2: in the 3D Garden the ducks and minions blend into the foliage, and the boss
 * fight holds the boss, his name plate twice, crows, balloons, rings, splashes and a stream of bombs at once). Every number is here.
 */

/** The kill switch: false (or `?readable=0` in a test-link build) and every creature, backdrop and boss fight is exactly as before. */
export const READABLE_ON = true;
export const READABLE_PARAM = 'readable';

/** The metric: two colours blend when their lightness ratio is under `minRatio` and their hue is within `minHueDeg` (or either is nearly grey). */
export const BLEND = { minRatio: 1.9, minHueDeg: 38, greyChroma: 0.08 } as const;

/** The creatures' Ink line is this many times its plain width (the toon pass swells a back face; a light edge would be a second pass, so none). */
export const RIM = { inkScale: 1.5 } as const;

/** The backdrop behind the creatures is calmer: the stage's grade (never a creature) keeps this much saturation and light, in every world. */
export const BACKDROP = { sat: 0.82, dim: 0.9 } as const;

/** The big tree that stands in the creature lane stands further out and a little smaller (the Garden's cover row; `h` and `x` as in `occluder.data.ts`). */
export const TREE = { tall: { x: 0.66, h: 0.22 }, wide: { x: 0.8, h: 0.33 } } as const;

/** The boss fight: the most small things (balloons, crows, minions) alive at once while a boss is out; the weak point's ring is drawn over them. */
export const BOSS_CLUTTER = {
  smalls: 3,
  weakRingDepth: 16,
} as const;
