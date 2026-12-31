/**
 * Every number of Dinosaur Valley's stage (docs/WORLD_DINO_2026-12-30.md): the sheet of painted things and where each stands, the volcano, the river
 * of lava that comes down from it, the tree ferns, the ribs of something very old and somebody's footprints. Placed as the Garden's flats are: `x` in
 * half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is negative), `h` a seen height as a share of the view's
 * height. The air is in `dinoAir.data.ts`.
 */

import type { SetProp } from '../propSet';

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1024, h: 1024 } as const;
export const BOXES = {
  frond: [4, 4, 500, 150],
  trunk: [4, 162, 110, 420],
  nest: [122, 162, 380, 230],
  fern: [512, 4, 300, 220],
  horsetail: [820, 4, 200, 330],
  rock_a: [512, 232, 300, 200],
  rock_b: [122, 400, 260, 182],
  bones: [820, 342, 200, 110],
  cycad: [772, 460, 248, 250],
  canopy: [4, 590, 760, 170],
  ridge: [4, 768, 760, 180],
  bloom: [772, 718, 248, 170],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type DinoProp = keyof typeof BOXES;

/** What stands about the valley, for an upright view and a sideways one (`extra`: left out on a slow device). */
export type Placed = SetProp & { readonly prop: DinoProp };
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'horsetail', x: 0.62, z: -2.0, h: 0.062, sway: 0.2, extra: true },
  { prop: 'rock_b', x: -0.5, z: -1.72, h: 0.034 },
  { prop: 'cycad', x: -0.72, z: -1.46, h: 0.08, sway: 0.1 },
  { prop: 'nest', x: -0.5, z: -1.04, h: 0.066 },
  { prop: 'bones', x: 0.18, z: -0.94, h: 0.024, extra: true },
  { prop: 'fern', x: -1.0, z: -0.8, h: 0.07, sway: 0.25 },
  { prop: 'rock_a', x: 1.0, z: -0.44, h: 0.07 },
  { prop: 'bloom', x: -1.0, z: -0.34, h: 0.062, sway: 0.1, extra: true },
  { prop: 'horsetail', x: 1.02, z: -0.2, h: 0.13, sway: 0.25, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'horsetail', x: 0.6, z: -2.0, h: 0.12, sway: 0.2, extra: true },
  { prop: 'rock_b', x: -0.36, z: -1.72, h: 0.06 },
  { prop: 'cycad', x: -0.56, z: -1.46, h: 0.15, sway: 0.1 },
  { prop: 'nest', x: -0.5, z: -1.04, h: 0.115 },
  { prop: 'bones', x: 0.12, z: -0.94, h: 0.042, extra: true },
  { prop: 'fern', x: -0.86, z: -0.84, h: 0.13, sway: 0.25 },
  { prop: 'rock_a', x: 0.94, z: -0.44, h: 0.13 },
  { prop: 'bloom', x: -0.92, z: -0.4, h: 0.12, sway: 0.1, extra: true },
  { prop: 'horsetail', x: 0.84, z: -0.6, h: 0.2, sway: 0.25, extra: true },
];

/** A tree fern: where its foot is, how tall it is seen, how far it leans (shares of its height), how many fronds and how long they are. */
export interface Tree {
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly lean: number;
  readonly fronds: number;
  readonly long: number;
  readonly lit: number;
  readonly extra?: boolean;
}
/** Farthest first. */
export const TREES_TALL: readonly Tree[] = [
  { x: -0.3, z: -2.35, h: 0.1, lean: 0.12, fronds: 9, long: 0.62, lit: 0.98, extra: true },
  { x: 0.98, z: -2.1, h: 0.15, lean: -0.1, fronds: 10, long: 0.56, lit: 0.94 },
  { x: -0.96, z: -1.86, h: 0.24, lean: 0.14, fronds: 12, long: 0.52, lit: 1.04 },
  { x: 1.12, z: -1.2, h: 0.31, lean: -0.13, fronds: 12, long: 0.44, lit: 0.98 },
];
export const TREES_WIDE: readonly Tree[] = [
  { x: -0.2, z: -2.35, h: 0.17, lean: 0.12, fronds: 9, long: 0.6, lit: 0.98, extra: true },
  { x: 0.78, z: -2.15, h: 0.24, lean: -0.1, fronds: 10, long: 0.56, lit: 0.94 },
  { x: -0.72, z: -1.9, h: 0.38, lean: 0.12, fronds: 12, long: 0.52, lit: 1.04 },
  { x: -1.0, z: -1.5, h: 0.46, lean: 0.12, fronds: 12, long: 0.46, lit: 1 },
  { x: 0.95, z: -1.36, h: 0.5, lean: -0.12, fronds: 12, long: 0.46, lit: 0.98 },
];

/** The far lines that close the valley. */
export const LINES = {
  ridge: { z: -3.9, h: { tall: 0.062, wide: 0.12 } },
  canopy: { z: -2.75, h: { tall: 0.046, wide: 0.086 } },
} as const;

type Rgb = readonly [number, number, number];
/** The volcano: a real cone with gullies, a broken lip, light in its throat and three runs of lava down its face. `run`: [turn round the cone, how far down, width]. */
export const VOLCANO = {
  z: -3.45,
  x: { tall: 0.1, wide: 0.26 },
  h: { tall: 0.112, wide: 0.155 },
  /** Shares of its height: half-width of its foot and of its lip. */
  foot: 1.5,
  lip: 0.24,
  segs: 22,
  rows: 7,
  gully: 0.075,
  lit: [0.93, 0.66, 0.62] as Rgb,
  dark: [0.46, 0.31, 0.45] as Rgb,
  ash: [0.4, 0.29, 0.4] as Rgb,
  ink: [0.24, 0.16, 0.26] as Rgb,
  throat: [1, 0.72, 0.28] as Rgb,
  lava: [1, 0.46, 0.2] as Rgb,
  core: [1, 0.84, 0.42] as Rgb,
  haze: 0.14,
  runs: [
    [-0.42, 0.62, 0.05],
    [0.1, 0.98, 0.08],
    [0.62, 0.5, 0.045],
  ],
} as const;

/** The river of lava: [x, z, half-width], all as seen, from the volcano's foot to the side of the valley. */
export const RIVER = {
  tall: [
    [0.12, -2.75, 0.05],
    [0.2, -2.3, 0.06],
    [0.02, -1.8, 0.07],
    [0.3, -1.4, 0.085],
    [0.95, -1.16, 0.1],
    [1.7, -0.98, 0.12],
  ],
  wide: [
    [0.26, -2.75, 0.028],
    [0.3, -2.3, 0.034],
    [0.14, -1.8, 0.04],
    [0.28, -1.4, 0.048],
    [0.7, -1.18, 0.056],
    [1.5, -1.0, 0.066],
  ],
  steps: 34,
  bank: [0.36, 0.24, 0.32] as Rgb,
  hot: [1, 0.42, 0.18] as Rgb,
  core: [1, 0.8, 0.36] as Rgb,
  glow: [1, 0.46, 0.16] as Rgb,
} as const;

/** The ribs of something very old, standing half out of the ground. */
export const RIBS = {
  at: { tall: { x: 0.72, z: -1.02, h: 0.1 }, wide: { x: 0.62, z: -0.94, h: 0.17 } },
  pairs: 5,
  /** Shares of the height: half the cage's width, how far one pair is behind the next, how it drifts sideways as it goes back. */
  half: 0.62,
  step: 0.42,
  drift: 0.3,
  thick: 0.09,
  sizes: [0.62, 0.86, 1, 0.94, 0.74],
  bone: [0.98, 0.93, 0.8] as Rgb,
  shade: [0.74, 0.63, 0.6] as Rgb,
  ink: [0.3, 0.2, 0.28] as Rgb,
} as const;

/** Somebody's footprints up the middle of the valley, nearest first: [x, z, half-length as a share of the eye's distance, turn in degrees]. */
export const PRINTS = [
  [0.12, -0.08, 0.075, -4],
  [-0.24, -0.36, 0.07, 10],
  [0.16, -0.66, 0.07, 2],
  [-0.14, -1.0, 0.065, 12],
  [0.0, -1.34, 0.065, 4],
] as const;
export const PRINT = { dark: [0.42, 0.26, 0.3] as Rgb, lip: [1, 0.86, 0.7] as Rgb } as const;

/** The trodden earth: one tile's size on the ground, its picture's side, and how far the valley runs. */
export const EARTH = { tile: 620, tilePx: 512, far: -4.2 } as const;

/** What moves by itself: the mountain's breath, crust sailing down the river, an egg in the nest that is nearly ready, and dragonflies as long as an arm. */
export const LIFE = {
  puffs: { full: 9, low: 5, everyS: 1.35, forS: 11, rise: 0.62, drift: -0.34, grow: [0.2, 0.62] as const, alpha: 0.85 },
  crust: { full: 9, low: 4, forS: 15, size: 0.9 },
  egg: { everyS: [4, 8] as const, forS: 2.4, x: 0.03, up: 0.36, size: 0.62, wakeNear: 130 },
  flies: { full: 3, low: 2, h: { tall: 0.026, wide: 0.046 }, flap: 16 },
} as const;
