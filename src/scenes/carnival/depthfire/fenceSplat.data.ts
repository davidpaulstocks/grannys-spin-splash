/** THE FENCE SPLAT (the owner: "we want to see that the full power blasts splat on the back fence more visibly"): every number of the big splash a full pull leaves on the boards. Lengths are logical px, times ms. */

/** The kill switch: false (or `?splat=0` where test links work) leaves the back line's plain splash. */
export const FENCE_SPLAT_ON = true;
export const FENCE_SPLAT_PARAM = 'splat';

/** Its pictures' names begin so: the 3D stage lays them behind its creatures (`castList.ts`). */
export const SPLAT_KEY = 'fsplat';

export const FENCE_SPLAT = {
  /** A pull this full, landing this deep, is on the boards. */
  fromPower: 0.9,
  fromDepth: 0.9,
  /** Splats on the fence at once (a slow phone: the second figure); past it the oldest gives way. */
  cap: [6, 3] as readonly [number, number],
  /** Its width as a share of the view's shorter side. */
  widthShare: 0.5,
  /** Its middle stays this far under the screen's top (share of its width). */
  topRoom: 0.56,
  /** Slapped on with a bounce, stands, then dries off. */
  popMs: 190,
  holdMs: 3200,
  fadeMs: 1300,
  alpha: 0.92,
  /** Water running down the boards: how many, how far (shares of the splat's width), how long each runs, and how long the next one waits. */
  drips: [5, 2] as readonly [number, number],
  dripLen: [0.34, 0.62] as readonly [number, number],
  dripMs: 1700,
  dripGapMs: 130,
  /** Under every creature, over the painting and the stage. */
  depth: 5.4,
  /** The burst itself: the ring's size, the spray, and the camera's lean (never on a slow phone). */
  ring: 2.6,
  spray: 34,
  sprayPower: 1.5,
  nudge: { zoom: 0.028, lean: 0.06, inMs: 60, outMs: 240 },
  shapes: 3,
  bakePx: 128,
} as const;
