/**
 * Every number of the Beach's stage (docs/WORLD_BEACH_2026-12-30.md): the sheet of painted things and where each stands, the line of the shore,
 * the sea and its waves, the pier, the huts, the palms, the windbreak (the air is in `beachAir.data.ts`).
 * Placed as the Garden's flats are: `x` in half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is
 * negative), `h` a seen height as a share of the view's height.
 */

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  trunk: [4, 4, 90, 356],
  frond: [100, 4, 360, 140],
  nuts: [100, 150, 110, 100],
  buoy: [216, 150, 110, 100],
  hut_a: [470, 4, 200, 260],
  hut_b: [676, 4, 200, 260],
  hut_c: [882, 4, 200, 260],
  hut_side: [1088, 4, 160, 170],
  hut_roof: [1254, 4, 200, 170],
  boat: [1254, 180, 190, 230],
  sparkle: [1088, 180, 64, 64],
  piper_a: [1156, 180, 92, 84],
  piper_b: [1156, 268, 92, 84],
  crest: [470, 270, 612, 92],
  lace: [470, 368, 612, 120],
  veil: [470, 494, 612, 60],
  lighthouse: [4, 366, 250, 420],
  rail: [470, 560, 380, 92],
  deck: [470, 658, 380, 110],
  leg: [856, 560, 40, 208],
  kiosk: [902, 560, 220, 250],
  lookout: [1128, 420, 150, 240],
  windbreak: [1284, 420, 248, 150],
  stake: [1500, 4, 32, 170],
  deckchair: [4, 796, 220, 220],
  sandcastle: [230, 796, 234, 220],
  towel_a: [470, 816, 190, 120],
  towel_b: [666, 816, 190, 120],
  icebox: [862, 816, 170, 150],
  bucket: [1038, 816, 140, 150],
  shells: [1184, 816, 120, 70],
  tuft: [1184, 892, 170, 124],
  prints: [1128, 666, 340, 100],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type BeachProp = keyof typeof BOXES;

export interface Placed {
  readonly prop: BeachProp;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  readonly lit?: number;
  /** Lies on the sand. */
  readonly flat?: boolean;
  /** Left out on a slow device. */
  readonly extra?: boolean;
}

/** What stands or lies about on the sand, for an upright view and a sideways one. */
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'lookout', x: 0.4, z: -1.52, h: 0.085 },
  { prop: 'towel_a', x: -0.6, z: -0.86, h: 0.05, flat: true },
  { prop: 'deckchair', x: -0.8, z: -0.98, h: 0.062 },
  { prop: 'prints', x: 0.3, z: -0.7, h: 0.05, flat: true, extra: true },
  { prop: 'icebox', x: -0.9, z: -0.66, h: 0.05 },
  { prop: 'towel_b', x: 0.78, z: -0.42, h: 0.05, flat: true, flip: true },
  { prop: 'sandcastle', x: 0.82, z: -0.66, h: 0.068 },
  { prop: 'bucket', x: 0.6, z: -0.52, h: 0.034, extra: true },
  { prop: 'shells', x: -0.62, z: -0.16, h: 0.03, flat: true, extra: true },
  { prop: 'tuft', x: -0.95, z: -0.24, h: 0.05, extra: true },
  { prop: 'tuft', x: 0.97, z: -0.1, h: 0.05, flip: true, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'lookout', x: 0.3, z: -1.5, h: 0.15 },
  { prop: 'towel_a', x: -0.5, z: -0.76, h: 0.08, flat: true },
  { prop: 'deckchair', x: -0.62, z: -0.98, h: 0.115 },
  { prop: 'prints', x: 0.2, z: -0.7, h: 0.08, flat: true, extra: true },
  { prop: 'icebox', x: -0.42, z: -1.02, h: 0.07 },
  { prop: 'towel_b', x: 0.62, z: -0.3, h: 0.08, flat: true, flip: true },
  { prop: 'sandcastle', x: 0.66, z: -0.6, h: 0.13 },
  { prop: 'bucket', x: 0.5, z: -0.5, h: 0.06, extra: true },
  { prop: 'shells', x: -0.62, z: -0.1, h: 0.05, flat: true, extra: true },
  { prop: 'tuft', x: -0.94, z: -0.2, h: 0.09, extra: true },
  { prop: 'tuft', x: 0.95, z: -0.06, h: 0.09, flip: true, extra: true },
];

/** The sand: one tile's size on the floor, its picture's side, and how far back it runs under the sea. */
export const SAND = { tile: 520, tilePx: 256, far: -2.4 } as const;

/** The line where sea meets sand: how deep it lies in the middle, how much farther back on the right (the huts' side) and nearer on the left. */
export const SHORE = { mid: -1.6, right: -0.34, left: 0.12, wet: 0.17 } as const;

/** The sea: its far edge (the horizon), its colours from there to the shore, and the haze over it. */
export const SEA = {
  far: -4.4,
  rows: 9,
  cols: 14,
  colours: [
    [0.29, 0.6, 0.84],
    [0.16, 0.56, 0.84],
    [0.12, 0.64, 0.83],
    [0.24, 0.78, 0.84],
    [0.56, 0.9, 0.86],
  ],
  haze: 0.16,
  wet: [0.72, 0.55, 0.36],
} as const;

/** The waves: how many are under way, seconds from the horizon to the sand and back, the share of that spent rolling, the crest's seen height, how far the foam runs up. */
export const WAVES = {
  n: 5,
  low: 4,
  periodS: 15,
  roll: 0.74,
  h: { tall: 0.021, wide: 0.036 },
  start: -3.9,
  run: 0.24,
  segments: 10,
  sparkles: { full: 26, low: 10, h: { tall: 0.014, wide: 0.024 } },
} as const;

/** The pier: where it starts and ends, its middle line (seen, at its start), its deck's height and half width as shares of the view. */
export const PIER = {
  x: { tall: -0.5, wide: -0.36 },
  from: -1.5,
  to: -3.5,
  parts: 6,
  h: { tall: 0.034, wide: 0.06 },
  half: { tall: 0.1, wide: 0.055 },
  rail: 0.8,
  kiosk: { tall: 0.052, wide: 0.09 },
} as const;

/** The huts, farthest first: one row along the back of the sand on the right, each a box with a gable (`h` seen; `w`, `deep` shares of its height). */
export const HUTS = {
  tall: [
    { front: 'hut_c', x: 0.56, z: -1.66, h: 0.082 },
    { front: 'hut_a', x: 0.68, z: -1.3, h: 0.1 },
    { front: 'hut_b', x: 0.8, z: -0.98, h: 0.12 },
  ],
  wide: [
    { front: 'hut_c', x: 0.5, z: -1.68, h: 0.16 },
    { front: 'hut_a', x: 0.62, z: -1.4, h: 0.18 },
    { front: 'hut_b', x: 0.78, z: -1.12, h: 0.21 },
  ],
  w: 0.72,
  deep: 0.8,
  /** The eaves' height, a share of the whole. */
  eave: 0.62,
  over: 0.07,
  sides: { hut_a: [1, 0.66, 0.78], hut_b: [0.62, 0.9, 0.8], hut_c: [0.66, 0.84, 1] },
  roofs: { hut_a: [0.42, 0.7, 0.86], hut_b: [1, 0.55, 0.7], hut_c: [1, 0.8, 0.42] },
} as const;

/** The palms: foot, seen height, how far the top leans (a share of the height), fronds. */
export const PALMS = {
  tall: [{ x: -0.86, z: -1.12, h: 0.215, lean: 0.24, fronds: 9 }],
  wide: [
    { x: -0.84, z: -1.0, h: 0.42, lean: 0.2, fronds: 9 },
    { x: 0.97, z: -0.72, h: 0.4, lean: -0.2, fronds: 8 },
  ],
  trunk: 0.075,
  frond: 0.5,
  sway: 0.05,
} as const;

/** The striped windbreak: its stakes (`x` seen at `z`), its seen height. */
export const WINDBREAK = {
  tall: { h: 0.042, stakes: [[-1.02, -0.52], [-0.84, -0.6], [-0.72, -0.5], [-0.56, -0.58]] },
  wide: { h: 0.085, stakes: [[-1.0, -0.42], [-0.86, -0.52], [-0.76, -0.42], [-0.64, -0.52]] },
} as const;

/** Far out: the lighthouse on its rock, and the sails that cross. */
export const FAR = {
  lighthouse: { tall: { x: 0.2, z: -3.9, h: 0.105 }, wide: { x: 0.1, z: -3.9, h: 0.19 } },
  boats: [
    { z: -4, h: { tall: 0.036, wide: 0.066 }, speed: 0.011, at: -0.3 },
    { z: -3.2, h: { tall: 0.048, wide: 0.086 }, speed: -0.016, at: 0.7 },
  ],
} as const;

/** Two buoys that ride the waves. */
export const BUOYS = [
  { x: { tall: 0.5, wide: 0.36 }, z: -2.7, h: { tall: 0.022, wide: 0.038 } },
  { x: { tall: -0.02, wide: 0.02 }, z: -2.3, h: { tall: 0.024, wide: 0.042 } },
] as const;

/** Two sandpipers run up and down the wet sand with the foam. */
export const PIPERS = { n: 2, h: { tall: 0.017, wide: 0.03 }, keep: 0.05, speed: 0.05, flee: 5 } as const;
