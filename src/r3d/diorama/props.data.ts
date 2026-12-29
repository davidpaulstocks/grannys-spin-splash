/** Where the hand-modelled props stand, and every number of the stage's moving extras (clouds, motes, leaves, blades, wind). Placed as the painted flats are: `x` in half-widths of the view as seen at rest, `z` a share of the eye's distance, `h` the seen height as a share of the view's height. */

import { PROP_BOXES } from './propsAtlas.data';

export type PropName = keyof typeof PROP_BOXES;

export interface PropPlace {
  readonly prop: PropName;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  readonly lit?: number;
  /** How far the wind moves its top (px at the play plane's scale, as a share of the wind). */
  readonly sway?: number;
  /** Left out on a slow device. */
  readonly extra?: boolean;
}

export const PROP_ART = 'r3d/diorama/garden_props.webp';

export const PROPS_TALL: readonly PropPlace[] = [
  { prop: 'fartrees', x: -0.5, z: -1.55, h: 0.19, sway: 0.1, lit: 0.9 },
  { prop: 'fartrees', x: 0.75, z: -1.7, h: 0.17, flip: true, sway: 0.1, lit: 0.88 },
  { prop: 'hedge', x: -0.62, z: -0.52, h: 0.075, sway: 0.5, lit: 0.95 },
  { prop: 'hedge', x: 0.7, z: -0.53, h: 0.07, flip: true, sway: 0.5, lit: 0.95 },
  { prop: 'bush_c', x: 0.98, z: -0.6, h: 0.075, sway: 0.6 },
  { prop: 'birdbath', x: -0.5, z: -0.27, h: 0.1, lit: 1.04 },
  { prop: 'bush_b', x: 0.46, z: -0.3, h: 0.062, sway: 0.7 },
  { prop: 'barrow', x: 0.34, z: -0.12, h: 0.06, flip: true, extra: true },
  { prop: 'stones', x: -0.12, z: 0.06, h: 0.03, extra: true },
  { prop: 'stones', x: 0.12, z: 0.34, h: 0.03, flip: true, extra: true },
];

export const PROPS_WIDE: readonly PropPlace[] = [
  { prop: 'fartrees', x: -0.45, z: -1.6, h: 0.3, sway: 0.1, lit: 0.9 },
  { prop: 'fartrees', x: 0.55, z: -1.75, h: 0.27, flip: true, sway: 0.1, lit: 0.88 },
  { prop: 'hedge', x: -0.55, z: -0.55, h: 0.12, sway: 0.5, lit: 0.95 },
  { prop: 'hedge', x: 0.58, z: -0.56, h: 0.11, flip: true, sway: 0.5, lit: 0.95 },
  { prop: 'bush_c', x: 0.94, z: -0.62, h: 0.12, sway: 0.6 },
  { prop: 'birdbath', x: -0.42, z: -0.3, h: 0.19, lit: 1.04 },
  { prop: 'bush_b', x: 0.32, z: -0.32, h: 0.11, sway: 0.7 },
  { prop: 'barrow', x: 0.62, z: -0.2, h: 0.1, flip: true, extra: true },
  { prop: 'stones', x: -0.08, z: 0.08, h: 0.05, extra: true },
  { prop: 'stones', x: 0.14, z: 0.34, h: 0.05, flip: true, extra: true },
];

/** The wind and the things it moves. Lengths are real units of the stage (the play plane's px). */
export const MOTION = {
  /** How far a full gust bends the top of a bush or a blade, as a share of the view's height. */
  windShare: 0.012,
  clouds: {
    /** Two decks: how high (as seen, share of the half height above the middle), how deep, how faint, and how fast. */
    decks: [
      { y: 0.58, z: -2.1, alpha: 0.9, speed: 0.005 },
      { y: 0.8, z: -2.15, alpha: 0.7, speed: 0.0085 },
    ],
  },
  blades: {
    count: 54,
    /** As seen: share of the view's height; and its width, a share of its height. */
    rise: [0.09, 0.17],
    wide: [0.085, 0.13],
    /** Rooted this far (share of the eye's distance) nearer than the screen's foot, within this much depth. */
    rootUnder: 0.02,
    deep: 0.05,
    half: 1.08,
    /** The middle left clear for the launcher, as a share of the half width. */
    clear: 0.34,
    inkPx: 2.2,
    rows: 6,
  },
  motes: { count: 70, size: [2.6, 7], rise: [14, 34], z: [-0.55, 0.3] },
  leaves: { count: 10, size: [15, 24], fall: [26, 52], z: [-0.5, 0.15] },
  moteColour: [1, 0.95, 0.68],
  leafColours: [
    [0.52, 0.78, 0.4],
    [0.4, 0.68, 0.38],
    [0.86, 0.7, 0.3],
    [0.74, 0.5, 0.26],
  ],
  bladeColours: [
    [0.36, 0.56, 0.34],
    [0.47, 0.67, 0.38],
    [0.28, 0.47, 0.32],
  ],
  bladeInk: [0.12, 0.21, 0.2],
} as const;

/** The eye's push-in (a share of its distance) when something arrives or lands, and how fast it eases back, ms. */
export const PUSH = {
  boss: 0.075,
  shake: 0.03,
  pop: 0.012,
  max: 0.09,
  tauMs: 340,
  popGapMs: 160,
} as const;
