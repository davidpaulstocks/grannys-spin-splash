/**
 * Every number of the Cricket Pitch's stage (docs/WORLD_CRICKET_2026-12-30.md): the sheet of painted things and where each stands, the mown
 * outfield, the pale strip with its creases and stumps, the rope, the sightscreen and the pavilion (the air is in `cricketAir.data.ts`).
 * Placed as the Garden's flats are: `x` in half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is
 * negative), `h` a seen height as a share of the view's height.
 */

import type { SetProp } from '../propSet';

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  oak: [4, 4, 420, 480],
  elm: [432, 4, 420, 480],
  poplar: [860, 4, 170, 400],
  pav_front: [1040, 4, 300, 170],
  pav_side: [1348, 4, 180, 170],
  pav_roof: [1040, 182, 300, 130],
  clock: [1348, 182, 130, 130],
  canopy: [1040, 320, 300, 60],
  woods: [4, 492, 760, 150],
  fence: [772, 492, 380, 96],
  scoreboard: [1176, 400, 270, 330],
  bunting: [4, 650, 332, 110],
  deckchair_a: [344, 650, 170, 170],
  deckchair_b: [522, 650, 170, 170],
  tea: [700, 650, 250, 210],
  roller: [958, 650, 210, 200],
  bush: [4, 768, 230, 120],
  basket: [4, 896, 230, 124],
  bats: [242, 828, 200, 190],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type CricketProp = keyof typeof BOXES;

/** What stands about the green, for an upright view and a sideways one (`extra`: left out on a slow device). */
type Placed = SetProp & { readonly prop: CricketProp };
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'bunting', x: 0.74, z: -1.8, h: 0.05, lift: 1.05, sway: 0.3 },
  { prop: 'scoreboard', x: 0.78, z: -1.42, h: 0.1 },
  { prop: 'deckchair_a', x: 0.84, z: -1, h: 0.046, extra: true },
  { prop: 'roller', x: 0.92, z: -0.62, h: 0.064 },
  { prop: 'tea', x: -0.82, z: -0.8, h: 0.068 },
  { prop: 'deckchair_b', x: 0.95, z: -0.18, h: 0.07, extra: true },
  { prop: 'basket', x: -0.95, z: -0.3, h: 0.05, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'bunting', x: 0.56, z: -1.8, h: 0.085, lift: 0.85, sway: 0.3 },
  { prop: 'scoreboard', x: 0.64, z: -1.36, h: 0.18 },
  { prop: 'deckchair_a', x: 0.6, z: -0.95, h: 0.095, extra: true },
  { prop: 'bats', x: -0.52, z: -1.12, h: 0.09, extra: true },
  { prop: 'roller', x: 0.86, z: -0.6, h: 0.14 },
  { prop: 'tea', x: -0.8, z: -0.7, h: 0.15 },
  { prop: 'deckchair_b', x: 0.93, z: -0.16, h: 0.14, extra: true },
  { prop: 'basket', x: -0.93, z: -0.12, h: 0.1, extra: true },
];

/** The trees behind the fence, farthest first: the sunlit oak on the left, the shaded elms on the right, as the painted backdrop has them. Their `z` is off the fence line. */
export const TREES_TALL: readonly Placed[] = [
  { prop: 'poplar', x: 0.46, z: -0.9, h: 0.17, lit: 1.04, sway: 0.1 },
  { prop: 'poplar', x: -0.44, z: -0.9, h: 0.14, lit: 1.08, sway: 0.1, flip: true },
  { prop: 'elm', x: 0.98, z: -0.5, h: 0.24, sway: 0.1 },
  { prop: 'oak', x: -0.96, z: -0.5, h: 0.24, sway: 0.1 },
];
export const TREES_WIDE: readonly Placed[] = [
  { prop: 'poplar', x: 0.36, z: -0.9, h: 0.27, lit: 1.04, sway: 0.1 },
  { prop: 'poplar', x: -0.3, z: -0.9, h: 0.23, lit: 1.08, sway: 0.1, flip: true },
  { prop: 'oak', x: -0.46, z: -0.75, h: 0.28, lit: 0.96, sway: 0.1, flip: true, extra: true },
  { prop: 'elm', x: 0.84, z: -0.5, h: 0.42, sway: 0.1 },
  { prop: 'oak', x: -0.9, z: -0.5, h: 0.42, sway: 0.1 },
];
/** Daisy bushes at the foot of the fence, either side of the sightscreen (`z` off the fence line). */
export const BUSHES_TALL: readonly Placed[] = [
  { prop: 'bush', x: 0.62, z: -0.12, h: 0.026, sway: 0.08, extra: true },
  { prop: 'bush', x: 0.98, z: -0.12, h: 0.03, sway: 0.08, flip: true, extra: true },
];
export const BUSHES_WIDE: readonly Placed[] = [
  { prop: 'bush', x: 0.36, z: -0.12, h: 0.05, sway: 0.08, extra: true },
  { prop: 'bush', x: 0.9, z: -0.12, h: 0.056, sway: 0.08, flip: true, extra: true },
];

/** The far line of trees: its seen height, depth, and how many of its own widths cross the view. */
export const WOODS = { h: { tall: 0.055, wide: 0.1 }, z: -2.8 } as const;

/** The outfield: one tile holds a light and a dark band of mown grass, and the strip's lines are `line` px wide on the play plane. */
export const GREEN = { tile: 560, tilePx: 256 } as const;

/** The strip: half its width (half-widths of the view, real), how far it stands off the fence line, where it ends, its worn colours. */
export const STRIP = {
  half: { tall: 0.54, wide: 0.27 },
  off: 0.16,
  near: 0.5,
  colour: [0.93, 0.87, 0.71],
  worn: [0.78, 0.62, 0.43],
  /** Worn patches: across (shares of its half width), depth (below 0: this far before the far crease), half width, half depth, strength. */
  scuffs: [
    [-0.05, -0.12, 0.55, 0.16, 0.75],
    [0.28, -0.42, 0.3, 0.12, 0.5],
    [-0.3, -0.62, 0.26, 0.1, 0.4],
    [0.2, 0.1, 0.5, 0.1, 0.6],
    [-0.35, -0.95, 0.22, 0.07, 0.35],
  ],
  edge: 0.07,
  line: 8,
  white: [1, 1, 0.97],
  /** The crease lies this far before the far end; the near one at this depth. */
  crease: 0.12,
  nearCrease: -0.02,
} as const;

/** The stumps at the far end: seen height, spacing and thickness as shares of that height. */
export const STUMPS = {
  h: { tall: 0.05, wide: 0.09 },
  gap: 0.2,
  thick: 0.075,
  wood: [0.98, 0.8, 0.5],
  bail: [1, 0.62, 0.3],
} as const;

/** The boundary rope: an oval on the grass. Its far edge off the fence line, how far it reaches sideways (view half-widths, real) and its depth. */
export const ROPE = {
  off: 0.05,
  half: { tall: 1.62, wide: 1.2 },
  deep: 0.86,
  thick: 9,
  steps: 44,
  a: [1, 0.98, 0.92],
  b: [0.98, 0.56, 0.68],
} as const;

/** The picket fence behind the rope: seen height and gap behind the fence line. */
export const FENCE = { h: { tall: 0.03, wide: 0.055 }, back: 0.2, thick: 0.012 } as const;

/** The sightscreen: half its width, seen height, its slats, its feet and the thickness of its boards (shares of its height). */
export const SCREEN = {
  x: { tall: 0.03, wide: -0.02 },
  half: { tall: 0.4, wide: 0.24 },
  h: { tall: 0.13, wide: 0.205 },
  back: 0.08,
  slats: 13,
  feet: 0.13,
  thick: 0.05,
  gap: 0.09,
  cream: [0.95, 0.955, 0.92],
  ink: [0.24, 0.2, 0.32],
  steel: [0.5, 0.54, 0.68],
} as const;

/** The pavilion: where its front stands, its seen height to the eaves, width and depth as shares of that height. */
export const PAVILION = {
  x: { tall: -0.7, wide: -0.66 },
  h: { tall: 0.06, wide: 0.1 },
  back: 0.16,
  w: 1.9,
  deep: 1.25,
  roof: 0.72,
  eave: 0.14,
  porch: 0.5,
  posts: 5,
  white: [1, 0.98, 0.92],
  board: [0.86, 0.68, 0.48],
} as const;

/** Friends of the green: a mother duck and her two ducklings cross the outfield, white butterflies wander. */
export const LIFE = {
  ducks: { h: { tall: 0.028, wide: 0.05 }, small: 0.55, every: [5, 12], speed: 0.09, flee: 3.2, off: 0.1 },
  butterflies: { full: 4, low: 2, h: { tall: 0.013, wide: 0.024 }, flap: 9 },
} as const;
