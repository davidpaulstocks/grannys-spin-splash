/**
 * Every number of the Mountains' stage (docs/WORLD_MOUNTAINS_2026-12-30.md): an alpine meadow that ends at a rim, the pine valley below it, and the peaks over
 * the far side; a chalet, a hut, a stream, a cable-car line and a string of bunting. Placed as the Garden's flats are: `x` in half-widths of the view at rest,
 * `z` a share of the eye's distance (behind the play plane is negative), `h` a seen height as a share of the view's height. The air is in `mountainsAir.data.ts`.
 */

import type { SetProp } from '../propSet';

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1024, h: 1024 } as const;
export const BOXES = {
  range: [4, 4, 760, 170],
  forest: [4, 182, 760, 170],
  rim: [4, 360, 760, 74],
  front: [4, 442, 250, 210],
  side: [262, 442, 220, 130],
  roof: [262, 580, 220, 130],
  pine: [772, 4, 160, 300],
  pine_b: [772, 312, 130, 230],
  rock_a: [490, 442, 270, 190],
  rock_b: [490, 640, 190, 120],
  edelweiss: [4, 660, 230, 150],
  flowers: [4, 818, 230, 150],
  rail: [242, 718, 236, 110],
  sign: [910, 312, 110, 230],
  trough: [242, 836, 250, 130],
  logs: [500, 768, 190, 130],
  pylon: [772, 550, 120, 300],
  gondola: [900, 550, 120, 150],
  cloud: [700, 868, 320, 140],
  shade: [500, 906, 190, 100],
  flag_a: [900, 708, 54, 66],
  flag_b: [962, 708, 54, 66],
  puff: [900, 782, 76, 76],
  glint: [984, 782, 36, 36],
  butterfly: [984, 824, 36, 32],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type MountainProp = keyof typeof BOXES;

/** What stands about the meadow, for an upright view and a sideways one (`extra`: left out on a slow device). */
export type Placed = SetProp & { readonly prop: MountainProp };
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'pine_b', x: 0.02, z: -1.84, h: 0.052, sway: 0.1, extra: true },
  { prop: 'pine_b', x: 0.16, z: -1.8, h: 0.06, sway: 0.1 },
  { prop: 'pine', x: 0.98, z: -1.62, h: 0.13, sway: 0.1 },
  { prop: 'pine_b', x: 0.78, z: -1.56, h: 0.082, sway: 0.1, extra: true },
  { prop: 'sign', x: 0.36, z: -1.12, h: 0.062 },
  { prop: 'rock_a', x: 0.94, z: -1.0, h: 0.05 },
  { prop: 'trough', x: -0.36, z: -1.02, h: 0.036, extra: true },
  { prop: 'logs', x: -1.02, z: -0.98, h: 0.044 },
  { prop: 'rail', x: 0.98, z: -0.52, h: 0.056, extra: true },
  { prop: 'edelweiss', x: -0.96, z: -0.5, h: 0.05, sway: 0.2 },
  { prop: 'flowers', x: 1.0, z: -0.18, h: 0.07, sway: 0.25 },
  { prop: 'rock_b', x: -1.02, z: -0.12, h: 0.05, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'pine_b', x: 0.02, z: -1.84, h: 0.1, sway: 0.1, extra: true },
  { prop: 'pine_b', x: 0.12, z: -1.8, h: 0.115, sway: 0.1 },
  { prop: 'pine', x: 0.86, z: -1.62, h: 0.25, sway: 0.1 },
  { prop: 'pine_b', x: 0.72, z: -1.56, h: 0.15, sway: 0.1, extra: true },
  { prop: 'pine', x: -0.94, z: -1.7, h: 0.24, sway: 0.1, extra: true },
  { prop: 'sign', x: 0.3, z: -1.12, h: 0.12 },
  { prop: 'rock_a', x: 0.88, z: -1.0, h: 0.1 },
  { prop: 'trough', x: -0.3, z: -1.04, h: 0.07, extra: true },
  { prop: 'logs', x: -0.86, z: -0.98, h: 0.085 },
  { prop: 'rail', x: 0.86, z: -0.56, h: 0.11, extra: true },
  { prop: 'edelweiss', x: -0.88, z: -0.56, h: 0.1, sway: 0.2 },
  { prop: 'flowers', x: 0.92, z: -0.24, h: 0.13, sway: 0.25 },
  { prop: 'rock_b', x: -0.94, z: -0.3, h: 0.09, extra: true },
];

type Rgb = readonly [number, number, number];
interface Two {
  readonly tall: number;
  readonly wide: number;
}

/** The meadow: one tile's size on the ground, its picture's side, and the rim where it stops (the valley is under it). */
export const MEADOW = { tile: 560, tilePx: 512, far: -1.9 } as const;

/** The painted lines beyond the rim, farthest first. `drop` how far under the meadow a strip's foot is, a share of its height. */
export const LINES = {
  range: { z: -5.6, h: { tall: 0.088, wide: 0.16 }, drop: -0.05 },
  valley: { z: -3.1, up: { tall: 0.018, wide: 0.034 }, rgb: [0.46, 0.68, 0.56] as Rgb },
  forest: { z: -2.7, h: { tall: 0.07, wide: 0.125 }, drop: 0.5 },
  rim: { z: -1.9, h: { tall: 0.02, wide: 0.036 }, drop: 0.3 },
} as const;

/**
 * One peak, a real faceted body: `x` as seen, `z`, its seen height, `foot` its half-width and `deep` its half-depth (shares of its height), where the summit leans,
 * and how far down its snow reaches. `aretes`: the angles of its sharp ridges (0 faces the eye, minus is left).
 */
export interface Peak {
  readonly x: Two;
  readonly z: number;
  readonly h: Two;
  readonly foot: number;
  readonly lean: number;
  readonly snow: number;
  readonly seed: number;
  readonly aretes: readonly number[];
}
/** Farthest first. */
export const PEAKS: readonly Peak[] = [
  {
    x: { tall: -1.02, wide: -0.86 },
    z: -4.6,
    h: { tall: 0.125, wide: 0.235 },
    foot: 1.05,
    lean: 0.05,
    snow: 0.6,
    seed: 3,
    aretes: [-1.35, -0.35, 0.6, 1.4],
  },
  {
    x: { tall: 0.9, wide: 0.66 },
    z: -4.4,
    h: { tall: 0.118, wide: 0.215 },
    foot: 1.1,
    lean: -0.08,
    snow: 0.55,
    seed: 8,
    aretes: [-1.4, -0.62, 0.34, 1.35],
  },
  {
    x: { tall: -0.44, wide: -0.42 },
    z: -4.1,
    h: { tall: 0.1, wide: 0.18 },
    foot: 1.15,
    lean: -0.06,
    snow: 0.5,
    seed: 21,
    aretes: [-1.3, 0.1, 1.3],
  },
  {
    x: { tall: 0.02, wide: 0.1 },
    z: -3.7,
    h: { tall: 0.148, wide: 0.3 },
    foot: 0.74,
    lean: 0.2,
    snow: 0.52,
    seed: 5,
    aretes: [-1.42, -0.5, 0.52, 1.38],
  },
];
export const ROCK = {
  segs: 20,
  rows: 8,
  /** The foot is under the rim, down in the valley (a share of the height). */
  sink: 0.16,
  snowLit: [1, 0.99, 0.96] as Rgb,
  snowDark: [0.7, 0.81, 1] as Rgb,
  lit: [0.68, 0.6, 0.7] as Rgb,
  dark: [0.32, 0.34, 0.58] as Rgb,
  turf: [0.55, 0.7, 0.52] as Rgb,
  ink: [0.22, 0.22, 0.42] as Rgb,
  haze: 0.08,
} as const;

/** The stream: [x, z, half-width], all as seen, from the rim down to the side of the meadow. */
export const STREAM = {
  tall: [
    [0.34, -1.9, 0.03],
    [0.2, -1.66, 0.036],
    [0.06, -1.42, 0.044],
    [0.24, -1.16, 0.052],
    [0.12, -0.9, 0.062],
    [0.62, -0.68, 0.076],
    [1.6, -0.56, 0.09],
  ],
  wide: [
    [0.26, -1.9, 0.018],
    [0.18, -1.66, 0.022],
    [0.08, -1.42, 0.026],
    [0.18, -1.16, 0.03],
    [0.12, -0.9, 0.036],
    [0.5, -0.7, 0.042],
    [1.4, -0.58, 0.05],
  ],
  steps: 34,
  bank: [0.86, 0.8, 0.68] as Rgb,
  deep: [0.3, 0.66, 0.9] as Rgb,
  pale: [0.62, 0.89, 1] as Rgb,
  foam: [1, 1, 1] as Rgb,
} as const;

/** A path of trodden earth from the chalet's door up to the rim: [x, z, half-width]. */
export const PATH = {
  tall: [
    [-0.5, -1.3, 0.05],
    [-0.3, -1.46, 0.036],
    [-0.36, -1.66, 0.026],
    [-0.14, -1.9, 0.018],
  ],
  wide: [
    [-0.46, -1.3, 0.026],
    [-0.28, -1.46, 0.02],
    [-0.32, -1.66, 0.016],
    [-0.16, -1.9, 0.012],
  ],
  steps: 16,
  earth: [0.93, 0.82, 0.62] as Rgb,
  edge: [0.72, 0.68, 0.44] as Rgb,
} as const;

/** A timber house: where its front stands, how high its walls are seen, and, as shares of that height, its width, length, gable and eaves. `turn`: which side is seen (1: its right). */
export interface House {
  readonly x: Two;
  readonly z: number;
  readonly h: Two;
  readonly w: number;
  readonly long: number;
  readonly gable: number;
  readonly eave: number;
  readonly turn: 1 | -1;
  readonly snow: boolean;
}
export const HOUSES = {
  hut: {
    x: { tall: 0.6, wide: 0.5 },
    z: -1.78,
    h: { tall: 0.028, wide: 0.052 },
    w: 1.7,
    long: 1.5,
    gable: 0.7,
    eave: 0.24,
    turn: -1,
    snow: true,
  },
  chalet: {
    x: { tall: -0.78, wide: -0.66 },
    z: -1.22,
    h: { tall: 0.082, wide: 0.15 },
    w: 1.5,
    long: 1.4,
    gable: 0.62,
    eave: 0.24,
    turn: 1,
    snow: false,
  },
} as const satisfies Readonly<Record<string, House>>;

/** The cable-car line: its two pylons (foot and seen height), the rope between and past them, and the cabins on it. */
export const CABLE = {
  z: -2.2,
  posts: [
    { x: { tall: -1.12, wide: -0.98 }, h: { tall: 0.13, wide: 0.23 } },
    { x: { tall: 0.98, wide: 0.92 }, h: { tall: 0.17, wide: 0.31 } },
  ],
  /** How far the rope hangs under a straight line, a share of the first post's height. */
  sag: 0.2,
  steps: 14,
  rope: [0.24, 0.24, 0.4] as Rgb,
  thick: 0.0016,
  cabins: { full: 3, low: 2, forS: 46, h: { tall: 0.036, wide: 0.066 } },
} as const;

/** The bunting, from the chalet's gable to a pole by the stream, as seen. */
export const BUNTING = {
  z: -1.16,
  from: { tall: [-0.56, 0.098], wide: [-0.5, 0.185] },
  to: { tall: [0.34, 0.062], wide: [0.3, 0.12] },
  sag: 0.03,
  flags: { full: 11, low: 7 },
  size: { tall: 0.017, wide: 0.031 },
  rope: [0.98, 0.95, 0.86] as Rgb,
} as const;

/** What moves by itself: cabins on the wire, clouds and their shadows, smoke from the chimney, light on the water, butterflies. */
export const LIFE = {
  clouds: [
    { y: 0.7, z: -3.4, h: { tall: 0.05, wide: 0.09 }, a: 0.95, forS: 130, at: 0.1 },
    { y: 0.62, z: -2.9, h: { tall: 0.036, wide: 0.066 }, a: 0.85, forS: 95, at: 0.55 },
    { y: 0.8, z: -3.8, h: { tall: 0.04, wide: 0.07 }, a: 0.9, forS: 160, at: 0.8 },
  ],
  shade: { full: 2, low: 1, forS: 52, size: 1.3, a: 0.2 },
  smoke: { full: 6, low: 4, forS: 7, rise: 1.6, drift: 0.7, grow: [0.14, 0.5] as const, a: 0.7 },
  glints: { full: 14, low: 7, forS: 9 },
  butterflies: { full: 3, low: 2, h: { tall: 0.014, wide: 0.026 }, z: -0.9, shy: 120 },
} as const;
