/**
 * Every number of the Desert's stage (docs/WORLD_DESERT_2026-12-30.md): the sheet of painted things, where each stands, and the solid things
 * (dunes, pyramids, the rock arch, the tent, the ruin's columns, the camel track). Placed as the Garden's flats are: `x` in half-widths of the
 * view at rest, `z` a share of the eye's distance (behind the play plane is negative), `h` a seen height as a share of the view's height.
 * The air is in `desertAir.data.ts`.
 */

import type { SetProp } from '../propSet';

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1280, h: 1024 } as const;
export const BOXES = {
  palm_a: [4, 4, 290, 440],
  palm_b: [302, 4, 290, 440],
  tent: [600, 4, 420, 168],
  valance: [600, 180, 420, 56],
  sun: [1028, 4, 246, 246],
  rock: [600, 244, 256, 256],
  stone: [864, 258, 200, 242],
  brick: [1072, 258, 200, 200],
  pool: [4, 452, 440, 190],
  head: [452, 508, 240, 250],
  pots: [700, 508, 250, 210],
  camp: [958, 508, 274, 146],
  bush: [958, 662, 200, 120],
  reeds: [4, 650, 190, 130],
  print: [202, 650, 80, 80],
  lanterns: [4, 790, 440, 120],
  sign: [452, 766, 130, 170],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type DesertProp = keyof typeof BOXES;

type Placed = SetProp & { readonly prop: DesertProp };
/** What stands about the camp, for an upright view and a sideways one (`extra`: left out on a slow device). */
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'sign', x: -0.3, z: -1.24, h: 0.055 },
  { prop: 'pool', x: 0.36, z: -1.5, h: 0.05 },
  { prop: 'reeds', x: 0.02, z: -1.56, h: 0.026, sway: 0.14 },
  { prop: 'palm_a', x: 0.8, z: -1.44, h: 0.23, sway: 0.16 },
  { prop: 'reeds', x: 0.74, z: -1.36, h: 0.03, sway: 0.14, flip: true, extra: true },
  { prop: 'lanterns', x: -0.12, z: -1.46, h: 0.05, lift: 1.9, sway: 0.16 },
  { prop: 'head', x: -0.84, z: -1.02, h: 0.085 },
  { prop: 'bush', x: 0.72, z: -0.98, h: 0.034, sway: 0.1, extra: true },
  { prop: 'camp', x: -0.9, z: -0.6, h: 0.044 },
  { prop: 'pots', x: 0.98, z: -0.42, h: 0.078 },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'sign', x: 0.2, z: -1.2, h: 0.09 },
  { prop: 'pool', x: 0.42, z: -1.5, h: 0.085 },
  { prop: 'reeds', x: 0.22, z: -1.56, h: 0.045, sway: 0.14 },
  { prop: 'palm_b', x: 0.36, z: -1.66, h: 0.29, sway: 0.16, extra: true },
  { prop: 'palm_a', x: 0.66, z: -1.44, h: 0.4, sway: 0.16 },
  { prop: 'reeds', x: 0.58, z: -1.36, h: 0.05, sway: 0.14, flip: true, extra: true },
  { prop: 'lanterns', x: -0.14, z: -1.46, h: 0.085, lift: 1.75, sway: 0.16 },
  { prop: 'palm_b', x: -0.96, z: -1.2, h: 0.5, sway: 0.16, flip: true },
  { prop: 'head', x: 0.8, z: -1.02, h: 0.17 },
  { prop: 'bush', x: 0.95, z: -0.86, h: 0.07, sway: 0.1, extra: true },
  { prop: 'camp', x: -0.86, z: -0.62, h: 0.08 },
  { prop: 'pots', x: 0.94, z: -0.44, h: 0.15 },
];

/** The sun and what is far off, before the dunes. */
export const SUN_AT = {
  tall: { prop: 'sun', x: 0.2, z: -4, h: 0.125, lift: -0.08 },
  wide: { prop: 'sun', x: 0.05, z: -4, h: 0.25, lift: -0.08 },
} as const satisfies Readonly<Record<string, Placed>>;

/** A dune: a hill of sand, its crest winding down toward the eye (`bend`), gold on the sun's side and rose in the shade. `w` is half its foot, a share of its height. */
export interface Dune {
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly w: number;
  readonly bend: number;
}
/** Farthest first. */
export const DUNES_TALL: readonly Dune[] = [
  { x: 0.7, z: -3.9, h: 0.05, w: 5, bend: -0.5 },
  { x: -0.75, z: -3.8, h: 0.042, w: 5.5, bend: 0.4 },
  { x: 0.05, z: -3.2, h: 0.036, w: 6, bend: 0.5 },
  { x: -0.9, z: -2.7, h: 0.05, w: 4, bend: 0.5 },
  { x: 0.95, z: -2.4, h: 0.058, w: 4, bend: -0.6 },
];
export const DUNES_WIDE: readonly Dune[] = [
  { x: 0.62, z: -3.9, h: 0.09, w: 5, bend: -0.5 },
  { x: -0.55, z: -3.8, h: 0.08, w: 5.5, bend: 0.4 },
  { x: 0.08, z: -3.2, h: 0.065, w: 6, bend: 0.5 },
  { x: -0.85, z: -2.7, h: 0.1, w: 4, bend: 0.5 },
  { x: 0.92, z: -2.5, h: 0.11, w: 4, bend: -0.6 },
];

/** A pyramid far off: two faces, one in the sun. */
export interface Solid {
  readonly x: number;
  readonly z: number;
  readonly h: number;
}
export const PYRAMIDS_TALL: readonly Solid[] = [
  { x: 0.76, z: -3.6, h: 0.075 },
  { x: -0.3, z: -3.5, h: 0.05 },
];
export const PYRAMIDS_WIDE: readonly Solid[] = [
  { x: 0.42, z: -3.6, h: 0.16 },
  { x: -0.2, z: -3.5, h: 0.09 },
];
/** Half a pyramid's foot, how far its near corner stands out, and where that corner lies across it: shares of its height. */
export const PYRAMID = { half: 0.86, out: 0.8, corner: 0.18 } as const;

/** The rock arch: `w` half its width and `thick` its depth back, shares of its height; the hole is a little off its middle. */
export const ARCH = {
  tall: { x: 0.24, z: -2.05, h: 0.17 },
  wide: { x: 0.07, z: -2.05, h: 0.31 },
  w: 0.72,
  thick: 0.42,
  steps: 16,
  hole: { x: -0.05, w: 0.42, h: 0.7 },
} as const;

/** The nomads' tent: its front wall is painted, the walls and the swooping roof are solid. `turn` degrees to the middle of the view. */
export const TENT = {
  tall: { x: -0.86, z: -1.62, h: 0.17, turn: 22 },
  wide: { x: -0.56, z: -1.66, h: 0.36, turn: 14 },
  /** Shares of its height: half its front, how deep, the wall's height, the eaves' reach, and the roof's sag on the way up. */
  half: 0.6,
  deep: 0.9,
  wall: 0.48,
  eave: 0.07,
  sag: { at: 0.42, up: 0.62 },
} as const;

/** The ruin: columns (`up` how much of each still stands) and the beam over the first two. `r` its half thickness, shares of its height. */
export const RUIN = {
  tall: [
    { x: 1.0, z: -1.9, h: 0.1, up: 1 },
    { x: 0.8, z: -1.92, h: 0.1, up: 1 },
    { x: 0.62, z: -1.86, h: 0.1, up: 0.4 },
  ],
  wide: [
    { x: 0.9, z: -1.9, h: 0.2, up: 1 },
    { x: 0.79, z: -1.92, h: 0.2, up: 1 },
    { x: 0.68, z: -1.86, h: 0.2, up: 0.45 },
  ],
  r: 0.13,
  facets: 6,
  beam: 0.16,
} as const;

/** The camel track: prints from the eye's feet up over the far sand. */
export const TRACK = { from: 0.3, to: -3, prints: 34, size: 26, wander: 0.3, gait: 20 } as const;

/** The sand: one tile of ripples, and how far it runs. */
export const SAND = { tile: 700, tilePx: 512, far: -4.2 } as const;

/** What moves by itself: the caravan on the skyline, the shimmer over the hot sand, a ripple on the pool. */
export const LIFE = {
  /** Its depth lies between the sky's (-2.2) and the arch's: the stage is cut in two there to let it pass behind the arch. */
  caravan: { camels: 3, crossS: 46, waitS: [3, 9], z: -2.19, size: { tall: 0.032, wide: 0.058 }, gap: 0.17, bob: 0.05, hz: 1.1 },
  shimmer: { z: -2.18, h: { tall: 0.042, wide: 0.07 }, alpha: 0.5 },
  ripple: { everyS: [2, 5], forS: 2.2, wakeNear: 150, rings: 2 },
} as const;
