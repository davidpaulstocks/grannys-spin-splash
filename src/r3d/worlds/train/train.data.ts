/**
 * Every number of the Train's diorama (docs/WORLD_TRAIN_2026-12-30.md): the carriage's bay (a window between two seats) as a picture and in
 * the round, the atlas of painted props, where each stands, the carpet, the country that goes by and the carriage's air. Bay lengths are in bays:
 * 1 is one bay's width on the back wall, heights go up from the floor.
 */

import type { AirSpec } from '../airSpec';
import type { SetProp } from '../propSet';

/** The back wall: how far back it stands (a share of the eye's distance), and one bay's width as seen, a share of the view's width and never more than a share of its height. */
export const WALL = {
  z: -2.2,
  tall: { ofWidth: 0.62, ofHeight: 0.29 },
  wide: { ofWidth: 1, ofHeight: 0.36 },
} as const;

/** One bay as painted: px a bay, how high the picture reaches, the glass [from, to] across and up, and the picture rail. */
export const BAY = {
  px: 560,
  high: 1.25,
  glass: { x0: 0.26, x1: 0.74, y0: 0.2, y1: 0.55 },
  rail: 0.17,
  rack: 0.62,
} as const;

/** The seats: a side-on outline (x from the seat's back toward the window, y up), extruded from the wall toward the eye. */
export const SEAT = {
  /** [x, y] of the painted end's outline, up the back, over the wing and down the cushion's front: what runs back to the wall. */
  edge: [
    [0.006, 0],
    [0.006, 0.41],
    [0.03, 0.442],
    [0.09, 0.425],
    [0.122, 0.35],
    [0.104, 0.275],
    [0.078, 0.235],
    [0.186, 0.222],
    [0.19, 0.16],
    [0.205, 0.14],
    [0.2, 0.075],
    [0.188, 0.07],
    [0.188, 0],
  ],
  wide: 0.215,
  high: 0.45,
  deep: 0.3,
  colours: ['pink', 'blue', 'orange'],
} as const;

export const SEAT_TINT = {
  pink: [0.93, 0.48, 0.62],
  blue: [0.4, 0.62, 0.86],
  orange: [0.96, 0.62, 0.36],
  wood: [0.62, 0.38, 0.22],
} as const;

/** The atlas of props: where each is painted, [x, y, w, h] in px of `TRAIN_SIZE`. */
export const TRAIN_SIZE = { w: 1536, h: 1024 } as const;
export const TRAIN_BOXES = {
  seat_pink: [4, 4, 200, 412],
  seat_blue: [210, 4, 200, 412],
  seat_orange: [416, 4, 200, 412],
  view: [622, 4, 330, 244],
  table: [622, 254, 270, 162],
  rack_a: [958, 4, 570, 170],
  rack_b: [958, 180, 570, 170],
  trunks: [4, 424, 290, 330],
  mailbag: [300, 424, 230, 250],
  churn: [536, 424, 150, 250],
  hatbox: [692, 424, 200, 210],
  lantern: [898, 356, 130, 210],
  umbrellas: [1034, 356, 150, 290],
  mat: [1190, 356, 340, 300],
  paper: [536, 680, 230, 150],
  tickets: [772, 680, 190, 130],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type TrainProp = keyof typeof TRAIN_BOXES;

/** What lies on the floor. */
export const TRAIN_FLAT: ReadonlySet<string> = new Set<TrainProp>(['mat', 'paper', 'tickets']);
/** The props the bays stand themselves (the others are rows below). */
export const BAY_PROPS: readonly TrainProp[] = [
  'seat_pink', 'seat_blue', 'seat_orange', 'view', 'table', 'rack_a', 'rack_b',
];

export interface TrainPlace extends SetProp {
  readonly prop: TrainProp;
}

export const TRAIN_TALL: readonly TrainPlace[] = [
  { prop: 'mat', x: 0.02, z: -0.42, h: 0.17 },
  { prop: 'paper', x: -0.42, z: 0.12, h: 0.075, extra: true },
  { prop: 'tickets', x: 0.5, z: 0.02, h: 0.055, extra: true },
  { prop: 'trunks', x: -0.84, z: -0.72, h: 0.13 },
  { prop: 'umbrellas', x: 0.93, z: -0.95, h: 0.12, sway: 0.05 },
  { prop: 'mailbag', x: 0.84, z: -0.5, h: 0.1 },
  { prop: 'lantern', x: -0.55, z: -0.6, h: 0.066 },
  { prop: 'churn', x: -0.96, z: -0.14, h: 0.12, extra: true },
  { prop: 'hatbox', x: 0.94, z: -0.02, h: 0.095, extra: true },
];

export const TRAIN_WIDE: readonly TrainPlace[] = [
  { prop: 'mat', x: 0.02, z: -0.45, h: 0.24 },
  { prop: 'paper', x: -0.36, z: 0.1, h: 0.11, extra: true },
  { prop: 'tickets', x: 0.44, z: 0.02, h: 0.08, extra: true },
  { prop: 'trunks', x: -0.82, z: -0.75, h: 0.22 },
  { prop: 'umbrellas', x: 0.9, z: -1, h: 0.2, sway: 0.05 },
  { prop: 'mailbag', x: 0.76, z: -0.6, h: 0.16 },
  { prop: 'lantern', x: -0.63, z: -0.66, h: 0.1 },
  { prop: 'churn', x: -0.95, z: -0.22, h: 0.18, extra: true },
  { prop: 'hatbox', x: 0.95, z: -0.12, h: 0.14, extra: true },
];

/** The carpet: px of one tile, and its size on the floor (px of the play plane). */
export const TRAIN_CARPET = { px: 256, tile: 300, far: { tall: -2.18, wide: -2.18 } } as const;

/** The country that goes by: three painted strips that repeat, how many bays one is long, how far off each is (in distances to the glass) and its speed, bays a second. */
export const COUNTRY = {
  w: 1024,
  h: 256,
  long: 1.42,
  far: { off: 40, speed: 0.012 },
  mid: { off: 3.2, speed: 0.14 },
  near: { off: 1.4, speed: 0.95 },
  /** A tunnel: every so many seconds, how long it lasts and how quickly it swallows the train; the first one's own time. */
  tunnel: { every: 34, first: 15, lasts: 3.2, ease: 0.35 },
} as const;

/** The light the windows lay on the carpet (it slides under the passing trees), and the lamps between them. */
export const LIGHT = {
  patch: { from: -1.5, to: -0.35, lean: 0.34, alpha: 0.34, rgb: [1, 0.78, 0.42] },
  lamp: { y: 0.505, size: 0.34, alpha: 0.5, tunnel: 0.95, rgb: [1, 0.74, 0.36], flare: 0.7 },
} as const;

/** The carriage's air: a low gold sun through the glass, dust in it, and a few flakes of soot. */
export const TRAIN_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.84, 0.52],
    glow: { x: -0.3, y: 0.42, size: 0.7, alpha: 0.26, z: -1.95 },
    beams: [
      { x: -0.5, w: 0.24, z: -0.95, a: 0.6, lean: 0.5 },
      { x: 0.24, w: 0.22, z: -0.75, a: 0.45, lean: 0.5 },
    ],
    alpha: 0.5,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [{ z: -1.3, h: 0.035, a: 0.2, speed: 0.005 }],
    colour: [1, 0.92, 0.8],
  },
  FLOATERS: {
    motes: { full: 34, low: 10, size: [3, 6] },
    petals: { full: 6, low: 2, size: [6, 10] },
    moteColour: [1, 0.9, 0.62],
    petalColours: [
      [1, 0.93, 0.72],
      [0.98, 0.8, 0.5],
    ],
  },
  SCREEN: {
    edge: 0.36,
    shade: [0.16, 0.08, 0.14],
    warm: [1, 0.82, 0.58],
    warmAmount: 0.14,
    coolAmount: 0.08,
    grain: 0.018,
  },
};
