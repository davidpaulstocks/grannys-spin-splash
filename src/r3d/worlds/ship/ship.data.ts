/**
 * Every number of the Pirate Ship's stage (docs/WORLD_SHIP_2026-12-30.md): the sheet of painted things and where each stands on the deck, the
 * rail and the bow, the masts, the sail, the sea beyond (the air is in `shipAir.data.ts`, the roll in `rollRules.ts`).
 * Placed as the Garden's flats are: `x` in half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is
 * negative), `h` a seen height as a share of the view's height.
 */

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  sail: [4, 4, 520, 330],
  wall: [530, 4, 512, 110],
  cap: [530, 120, 512, 40],
  yard: [530, 166, 512, 40],
  mast: [1048, 4, 96, 380],
  shroud: [1150, 4, 300, 330],
  nest: [530, 212, 230, 160],
  pennant: [766, 212, 230, 110],
  cannon: [4, 340, 280, 190],
  barrels: [290, 340, 210, 250],
  chest: [530, 378, 240, 200],
  balls: [776, 378, 170, 150],
  coil: [952, 390, 180, 140],
  lantern: [1138, 390, 100, 170],
  crate: [1244, 340, 170, 160],
  bucket: [1420, 340, 112, 160],
  flags: [4, 596, 512, 90],
  rope: [4, 690, 512, 20],
  grate: [530, 586, 250, 150],
  chart: [786, 536, 200, 130],
  bowsprit: [992, 566, 110, 200],
  island: [1108, 566, 300, 150],
  galleon: [1108, 722, 170, 180],
  dolphin: [1284, 722, 170, 100],
  sparkle: [1414, 506, 64, 64],
  crest: [4, 716, 512, 60],
  plash: [4, 782, 220, 90],
  gull: [230, 782, 130, 70],
  flat: [1484, 506, 40, 40],
  halo: [786, 672, 160, 160],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type ShipProp = keyof typeof BOXES;

export interface Placed {
  readonly prop: ShipProp;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  /** Lies on the deck. */
  readonly flat?: boolean;
  /** Left out on a slow device. */
  readonly extra?: boolean;
}

/** What stands or lies about on the deck, for an upright view and a sideways one: always near the rails, the middle is the players'. */
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'grate', x: 0.02, z: -1.2, h: 0.055, flat: true },
  { prop: 'crate', x: 0.5, z: -1.52, h: 0.044 },
  { prop: 'cannon', x: -0.76, z: -1.22, h: 0.056 },
  { prop: 'balls', x: -0.5, z: -1.12, h: 0.027 },
  { prop: 'barrels', x: 0.86, z: -1.24, h: 0.085 },
  { prop: 'chest', x: 0.6, z: -1.08, h: 0.053 },
  { prop: 'coil', x: -0.9, z: -0.72, h: 0.042, extra: true },
  { prop: 'chart', x: -0.62, z: -0.36, h: 0.05, flat: true, extra: true },
  { prop: 'cannon', x: 0.84, z: -0.6, h: 0.07, flip: true },
  { prop: 'bucket', x: -0.9, z: -0.12, h: 0.05, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'grate', x: 0.02, z: -1.05, h: 0.1, flat: true },
  { prop: 'crate', x: 0.4, z: -1.56, h: 0.08 },
  { prop: 'cannon', x: -0.66, z: -1.24, h: 0.105 },
  { prop: 'balls', x: -0.5, z: -1.08, h: 0.052 },
  { prop: 'barrels', x: 0.62, z: -1.24, h: 0.155 },
  { prop: 'chest', x: 0.48, z: -1.0, h: 0.1 },
  { prop: 'coil', x: -0.72, z: -0.8, h: 0.08, extra: true },
  { prop: 'chart', x: -0.56, z: -0.42, h: 0.09, flat: true, extra: true },
  { prop: 'cannon', x: 0.78, z: -0.66, h: 0.13, flip: true },
  { prop: 'bucket', x: -0.88, z: -0.24, h: 0.1, extra: true },
];

/** The deck: one tile's size on the floor, its picture's side, its strips across and along. */
export const DECK = { tile: 520, tilePx: 512, rows: 18, cols: 6, near: 0.62 } as const;

/** The rail's line on the deck, from beside the eye round to the point of the bow: [x seen, z]; the left side is its mirror. */
export const RAIL = {
  tall: [[1.5, -0.7], [1.22, -1.05], [1.02, -1.32], [0.78, -1.6], [0.48, -1.82], [0.2, -1.95], [0, -2]],
  wide: [[1.6, -0.5], [1.24, -0.95], [0.98, -1.3], [0.7, -1.6], [0.42, -1.82], [0.17, -1.95], [0, -2]],
  /** Its real height and the width of its cap, shares of the view's height; the pieces each length is cut into. */
  h: { tall: 0.085, wide: 0.15 },
  cap: { tall: 0.026, wide: 0.046 },
  cuts: 2,
} as const;

export interface MastRow {
  readonly x: number;
  readonly z: number;
  /** Its seen width, a share of the view's height, and its seen height. */
  readonly w: number;
  readonly h: number;
}
/** The masts: the bow's, which holds the sail; the one with the crow's nest; and the great one beside the eye. */
export const MASTS = {
  tall: {
    fore: { x: 0.2, z: -1.86, w: 0.014, h: 0.32 },
    nest: { x: -0.66, z: -1.5, w: 0.017, h: 0.2 },
    main: { x: 0.98, z: -0.86, w: 0.05, h: 0.9 },
  },
  wide: {
    fore: { x: 0.1, z: -1.86, w: 0.026, h: 0.5 },
    nest: { x: -0.5, z: -1.5, w: 0.03, h: 0.24 },
    main: { x: 0.88, z: -0.95, w: 0.085, h: 1.2 },
  },
} as const satisfies Readonly<Record<string, Readonly<Record<string, MastRow>>>>;

/** The big sail: its foot over the deck and its height as shares of the view's (seen), the pieces it bellies in, how far it swings and fills. */
export const SAIL = {
  foot: { tall: 0.066, wide: 0.11 },
  h: { tall: 0.13, wide: 0.24 },
  cols: 8,
  rows: 3,
  belly: 0.1,
} as const;

/** The crow's nest: its height up its mast, its own seen height, and the pennant over it. */
export const NEST = { at: 0.6, h: { tall: 0.04, wide: 0.075 }, pennant: { tall: 0.03, wide: 0.055 } } as const;

/** The rope ladders from the rail up to a mast: [foot x, foot z, half width of the foot], the height they reach. */
export const SHROUDS = {
  tall: [
    { mast: 'nest', foot: -1.0, z: -1.34, half: 0.13, up: 0.17 },
    { mast: 'main', foot: 1.3, z: -1.0, half: 0.22, up: 0.4 },
  ],
  wide: [
    { mast: 'nest', foot: -0.92, z: -1.34, half: 0.1, up: 0.23 },
    { mast: 'main', foot: 1.22, z: -0.95, half: 0.14, up: 0.7 },
  ],
} as const;

/** The bunting's strings: from, to (seen across, seen height over the deck there), depth, sag. */
export const FLAGS = {
  tall: [
    { a: [-0.66, 0.155], b: [0.2, 0.225], z: -1.55, sag: 0.02 },
    { a: [0.2, 0.225], b: [0.98, 0.17], z: -1.55, sag: 0.022 },
  ],
  wide: [
    { a: [-0.5, 0.21], b: [0.1, 0.34], z: -1.55, sag: 0.03 },
    { a: [0.1, 0.34], b: [0.88, 0.28], z: -1.55, sag: 0.05 },
  ],
  h: { tall: 0.017, wide: 0.03 },
  parts: 7,
} as const;

/** The lit lantern that swings from the great mast: where it hangs, its size. */
export const LANTERN = {
  tall: { x: 0.8, z: -0.84, up: 0.185, h: 0.05, rope: 0.03 },
  wide: { x: 0.77, z: -0.93, up: 0.31, h: 0.085, rope: 0.05 },
} as const;

/** The sea beyond the rail: how far under the deck it lies, how far out it runs, its colours from the horizon in. */
export const SEA = {
  under: { tall: 0.13, wide: 0.2 },
  /** As far as the upright view's lens reaches. */
  far: -4.5,
  near: -0.9,
  rows: 8,
  colours: [
    [0.98, 0.84, 0.66],
    [0.44, 0.74, 0.8],
    [0.2, 0.64, 0.8],
    [0.13, 0.54, 0.76],
    [0.1, 0.46, 0.7],
  ],
  waves: { n: 7, low: 4, periodS: 15, h: { tall: 0.013, wide: 0.024 } },
  sparkles: { full: 18, low: 6, h: { tall: 0.012, wide: 0.02 } },
} as const;

/** What passes out there. */
export const FAR = {
  island: { x: { tall: -0.58, wide: -0.24 }, z: -4.4, h: { tall: 0.026, wide: 0.062 } },
  galleon: { z: -4.1, h: { tall: 0.036, wide: 0.066 }, speed: 0.012, at: 0.75 },
  /** A dolphin leaps now and then: how often, how long, how far and high (shares), its size. */
  dolphin: { z: -3.1, everyS: 7, forS: 1.5, across: 0.26, up: { tall: 0.052, wide: 0.09 }, h: { tall: 0.02, wide: 0.036 } },
} as const;

/** The gulls that sit on the rail and leave it when water falls near: which point of the line, which side. */
export const PERCHES = [
  { at: 3.3, side: -1 },
  { at: 4.4, side: 1 },
] as const;
export const GULL = { h: { tall: 0.018, wide: 0.032 }, awayS: 6, wake: 130 } as const;
