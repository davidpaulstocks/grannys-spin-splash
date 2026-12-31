/**
 * Every number of the Haunted House's stage (docs/WORLD_HAUNTED_2026-12-30.md): the sheet of painted things, the crooked hallway, the wonky staircase, the moonlit
 * window and what stands and floats about. The room is built in real lengths: `X` in half-widths of the view on the play plane, `UP` in heights of the view, depth as
 * a share of the eye's distance (behind the play plane is negative). What merely stands is placed as the Garden's flats are.
 */

import type { SetProp } from '../propSet';

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  bay_portrait: [4, 4, 300, 440],
  bay_fire: [308, 4, 300, 440],
  bay_door: [612, 4, 300, 440],
  back: [916, 4, 460, 440],
  clock: [1380, 4, 152, 440],
  armchair: [4, 452, 260, 260],
  stand: [268, 452, 110, 330],
  plant: [382, 452, 170, 280],
  gramophone: [556, 452, 190, 320],
  trunk: [750, 452, 230, 170],
  books: [750, 630, 150, 140],
  web: [1248, 452, 280, 280],
  riser: [4, 790, 300, 70],
  tread: [4, 866, 300, 70],
  ceiling: [308, 790, 300, 200],
  newel: [612, 790, 70, 220],
  side: [686, 790, 160, 200],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type HauntedProp = keyof typeof BOXES;

/** The hallway. */
export const HALL = {
  /** The far wall, and how far the side walls come toward the eye. */
  back: -2.3,
  near: 0.2,
  /** Half its width at the floor, the height of its walls, and how far they lean in at the top (a share of the half-width). */
  x: { tall: 1.86, wide: 1.22 },
  up: { tall: 0.6, wide: 0.84 },
  lean: 0.07,
  /** Bays along each side wall, farthest first. */
  left: ['bay_portrait', 'bay_portrait', 'bay_door', 'bay_portrait'],
  right: ['bay_portrait', 'bay_fire', 'bay_portrait', 'bay_door'],
  haze: 0.6,
} as const;

/** The great window in the far wall: half its width, its foot over the floor and its height, shares of the wall's height. */
export const WINDOW = { half: { tall: 0.25, wide: 0.24 }, foot: 0.2, h: 0.72 } as const;

/** The staircase up the left wall: from its foot to the landing (shares of the eye's distance), its inner edge (in the wall's half-width), the landing's height (of the wall's) and its steps. */
export const STAIRS = {
  foot: { tall: -1.12, wide: -1.0 },
  top: -2.06,
  inner: { tall: 0.56, wide: 0.64 },
  up: 0.42,
  steps: 9,
  /** The banister over the treads, a share of the wall's height. */
  rail: 0.13,
  /** How far each step is out of true, a share of a step. */
  wonk: [0.1, -0.16, 0.2, -0.08, 0.14, -0.2, 0.06, 0.18, -0.12],
} as const;

/** The portraits: on a bay and on the far wall, the picture's middle, width and height (shares of the box), and who sits in it. Their eyes stand `eyes.x` either side of the middle and `eyes.y` over it (shares of the picture's width and height); `r` is an eye's half-width. */
export const PORTRAIT = {
  bay: { x: 0.5, y: 0.33, w: 0.68, h: 0.32 },
  back: [
    { x: 0.135, y: 0.3, w: 0.17, h: 0.27, who: 'lady' },
    { x: 0.87, y: 0.34, w: 0.19, h: 0.3, who: 'gent' },
  ],
  eyes: { x: 0.15, y: 0.05, r: 0.088 },
} as const;

/** One tile of the chequered floor on the ground, its picture's side. */
export const FLOOR = { tile: 460, tilePx: 512 } as const;

export type Placed = SetProp & { readonly prop: HauntedProp };
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'clock', x: 0.4, z: -1.9, h: 0.135 },
  { prop: 'books', x: -0.24, z: -1.86, h: 0.035 },
  { prop: 'stand', x: 0.24, z: -1.98, h: 0.08 },
  { prop: 'gramophone', x: 0.62, z: -1.74, h: 0.085 },
  { prop: 'stand', x: -0.44, z: -0.96, h: 0.15 },
  { prop: 'trunk', x: -0.88, z: -0.62, h: 0.085 },
  { prop: 'armchair', x: 0.95, z: -0.44, h: 0.13 },
  { prop: 'plant', x: -1.0, z: -0.24, h: 0.17, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'clock', x: 0.29, z: -1.92, h: 0.25 },
  { prop: 'stand', x: 0.2, z: -1.98, h: 0.14 },
  { prop: 'books', x: -0.2, z: -1.86, h: 0.06 },
  { prop: 'gramophone', x: 0.41, z: -1.76, h: 0.16 },
  { prop: 'stand', x: -0.27, z: -0.92, h: 0.25 },
  { prop: 'trunk', x: -0.68, z: -0.66, h: 0.15 },
  { prop: 'armchair', x: 0.76, z: -0.56, h: 0.23 },
  { prop: 'plant', x: -0.9, z: -0.3, h: 0.3, extra: true },
];

/** The cobwebs in the corners under the ceiling, drawn over the room: [x, y] as seen (y up), depth, seen height, mirrored. */
export const WEBS = {
  tall: [
    [-0.5, 0.86, -2.2, 0.09, false],
    [0.86, 0.72, -1.0, 0.13, true],
  ],
  wide: [
    [-0.36, 0.86, -2.2, 0.16, false],
    [0.7, 0.86, -1.0, 0.24, true],
  ],
} as const;

/** Candles that nobody is holding: [x, y] as seen (y up from the middle, a share of half the height), depth, seen height. */
export const CANDLES = {
  tall: [
    [0.74, 0.44, -0.9, 0.034],
    [-0.8, 0.5, -0.9, 0.032],
    [0.46, 0.66, -1.5, 0.024],
    [-0.52, 0.7, -1.5, 0.023],
    [0.95, 0.4, -0.5, 0.042],
    [-0.94, 0.26, -0.5, 0.04],
  ],
  wide: [
    [0.62, 0.4, -0.9, 0.06],
    [-0.6, 0.5, -0.9, 0.058],
    [0.34, 0.66, -1.5, 0.044],
    [-0.24, 0.7, -1.5, 0.042],
    [0.9, 0.36, -0.5, 0.074],
    [-0.88, 0.24, -0.5, 0.072],
  ],
} as const;

/** What moves by itself. */
export const LIFE = {
  flame: { hz: 8.4, glow: 5.2 },
  candle: { bob: 0.24, hz: 0.42 },
  /** Two clouds cross the moon, each this many seconds a crossing; at their thickest this share of the moonlight is left. */
  cloud: { crossS: [34, 23] as const, left: 0.45 },
  /** The clock: its pendulum, and the little spook that pops out of its hood when it strikes. */
  clock: { hz: 0.5, swing: 0.3, everyS: [12, 20] as const, forS: 2.2 },
  /** The portraits' eyes: how fast they turn, how long they stay on the last splash, and how often they blink. */
  eyes: { speed: 7, holdS: 2.4, blinkS: 3.7 },
  /** The fire in the grate. */
  fire: { h: 0.2 },
} as const;
