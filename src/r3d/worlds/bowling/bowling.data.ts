/**
 * Every number of the Bowling Alley's 3D stage (docs/WORLD_BOWLING_2026-12-30.md): a 1950s alley at league night, teal walls, honey boards and neon.
 * The set is painted at load on a canvas (nothing is downloaded). `x` is in half-widths of the view as seen at rest, `z` a share of the eye's
 * distance (behind the play plane is negative), `h` the seen height as a share of the view's height, `lift` the foot's height in its own heights.
 */

import type { LightRow } from '../../light/lightRows.data';
import type { AirSpec } from '../airSpec';
import type { SetProp } from '../propSet';

/** The kill switch: `?bowlingstage=0` (test-link builds) puts the painted alley back. */
export const BOWLING_PARAM = 'bowlingstage';

/** The atlas of painted things: [x, y, w, h] in px of `BOWL_SIZE`. */
export const BOWL_SIZE = { w: 1536, h: 1024 } as const;
export const BOWL_BOXES = {
  mask_a: [4, 4, 372, 170],
  mask_b: [384, 4, 372, 170],
  mask_c: [764, 4, 372, 170],
  monitor: [1144, 4, 250, 170],
  post: [1402, 4, 100, 520],
  pit: [4, 182, 372, 190],
  sign: [384, 182, 372, 372],
  boomer_a: [764, 182, 150, 150],
  boomer_b: [922, 182, 150, 150],
  burst: [1080, 182, 150, 150],
  diamond: [1238, 182, 100, 150],
  lamp: [764, 340, 150, 214],
  pin: [922, 340, 96, 214],
  ball_pink: [1026, 340, 104, 104],
  ball_blue: [1138, 340, 104, 104],
  ball_gold: [1250, 340, 104, 104],
  ball_mint: [1026, 450, 104, 104],
  pin_down: [1138, 450, 214, 104],
  rack: [4, 562, 330, 300],
  feeder: [342, 562, 210, 230],
  seat: [560, 562, 300, 220],
  table: [868, 562, 200, 280],
  shoes: [1076, 562, 190, 130],
  bag: [1274, 562, 200, 180],
  lane: [4, 870, 700, 150],
  decal: [712, 850, 340, 170],
  towel: [1076, 750, 190, 100],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type BowlProp = keyof typeof BOWL_BOXES;

/** What lies on the floor rather than stands on it, and what hangs by its top. */
export const BOWL_FLAT: ReadonlySet<string> = new Set<BowlProp>(['decal']);
export const BOWL_HANGERS: ReadonlySet<string> = new Set<BowlProp>(['lamp']);

/** The walls and the floor. */
export const WALL = { z: -2.2, tile: 512 } as const;
export const BOARDS = { far: -0.52, tile: { tall: 520, wide: 640 }, tilePx: 256 } as const;

/** The lanes: where they start (the foul line) and end (the pins), one lane's whole width as a share of the view's, and the parts of that width. */
export const LANES = {
  foul: -0.5,
  back: { tall: -1.65, wide: -1.6 },
  pitch: { tall: 0.52, wide: 0.25 },
  board: 0.7,
  gutter: 0.1,
  /** The raised cap between two lanes: its height as a share of the lane's width. */
  cap: 0.07,
  rows: 9,
  /** The tint of each lane, in turn from the middle one. */
  tints: [
    [1, 0.78, 0.52],
    [1, 0.95, 0.72],
    [1, 1, 0.98],
    [0.98, 0.88, 0.6],
  ],
} as const;

/** The pits and the masking panels over them, heights as shares of a lane's width. */
export const PITS = { h: 0.52, deep: 0.05, mask: 0.46, maskZ: 0.035, pin: 0.34 } as const;
/** Ten pins as they stand: across (shares of the board) and back (shares of the pit's depth). */
export const TEN_PINS: readonly (readonly [number, number])[] = [
  [-0.36, 1], [-0.12, 1], [0.12, 1], [0.36, 1],
  [-0.24, 0.66], [0, 0.66], [0.24, 0.66],
  [-0.12, 0.33], [0.12, 0.33],
  [0, 0],
];
/** The lane the evening's lonely bowler plays: its pins are the life's (`bowlLife.ts`), not the still set's. */
export const LIVE_LANE = -1;

/** The timber posts (as drawn, `x` in half-widths) and the neon on the back wall: seen place (`y` a share of the view's height above the middle), height and light. */
export const POSTS = { z: -1.25, x: { tall: 0.98, wide: 0.86 }, w: { tall: 0.085, wide: 0.05 } } as const;
export interface Neon {
  readonly prop: BowlProp;
  readonly x: number;
  readonly y: { readonly tall: number; readonly wide: number };
  readonly h: { readonly tall: number; readonly wide: number };
  readonly turn: number;
}
export const NEON: readonly Neon[] = [
  { prop: 'sign', x: 0, y: { tall: 0.342, wide: 0.36 }, h: { tall: 0.142, wide: 0.27 }, turn: 0 },
  { prop: 'boomer_a', x: -0.62, y: { tall: 0.3, wide: 0.33 }, h: { tall: 0.06, wide: 0.12 }, turn: 0.2 },
  { prop: 'boomer_b', x: 0.63, y: { tall: 0.31, wide: 0.34 }, h: { tall: 0.06, wide: 0.12 }, turn: -0.25 },
  { prop: 'burst', x: -0.52, y: { tall: 0.415, wide: 0.42 }, h: { tall: 0.055, wide: 0.1 }, turn: 0 },
  { prop: 'diamond', x: 0.5, y: { tall: 0.42, wide: 0.43 }, h: { tall: 0.05, wide: 0.1 }, turn: 0.1 },
];

export const BOWL_TALL: readonly SetProp[] = [
  { prop: 'monitor', x: -0.5, z: -1.5, h: 0.045, lift: 4.35, lit: 1.06 },
  { prop: 'lamp', x: -0.7, z: -0.95, h: 0.1, lift: 6.4, sway: 0.3 },
  { prop: 'seat', x: 1.02, z: -0.04, h: 0.1 },
  { prop: 'shoes', x: 0.5, z: -0.44, h: 0.03, extra: true },
  { prop: 'bag', x: -0.55, z: -0.36, h: 0.045, extra: true },
  { prop: 'decal', x: 0.05, z: -0.12, h: 0.12, lit: 0.95 },
  { prop: 'table', x: -0.98, z: 0.02, h: 0.12, extra: true },
];
export const BOWL_WIDE: readonly SetProp[] = [
  { prop: 'monitor', x: -0.42, z: -1.5, h: 0.09, lift: 4.1, lit: 1.06 },
  { prop: 'lamp', x: -0.62, z: -0.95, h: 0.16, lift: 4.6, sway: 0.3 },
  { prop: 'seat', x: 0.95, z: -0.02, h: 0.17 },
  { prop: 'shoes', x: 0.5, z: -0.44, h: 0.055, extra: true },
  { prop: 'bag', x: -0.55, z: -0.36, h: 0.08, extra: true },
  { prop: 'decal', x: 0.05, z: -0.12, h: 0.18, lit: 0.95 },
  { prop: 'table', x: -0.93, z: 0, h: 0.2, extra: true },
];

/** The neon's shine on the polished approach: long streaks toward the eye, [x in half-widths, width in half-widths, colour, strength]. */
export const SHINES: readonly (readonly [number, number, readonly [number, number, number], number])[] = [
  [0, 0.34, [1, 0.62, 0.66], 0.3],
  [-0.6, 0.16, [1, 0.5, 0.66], 0.2],
  [0.6, 0.16, [0.55, 0.95, 0.8], 0.18],
];

/** The solid furniture (a real front, side and top): the shoe rack on the right, the ball feeder with its row of balls on the left. */
export const SOLIDS = {
  rack: { x: { tall: 0.98, wide: 0.88 }, z: -0.42, h: { tall: 0.13, wide: 0.24 }, deep: 0.32 },
  feeder: { x: { tall: -0.84, wide: -0.84 }, z: -0.56, h: { tall: 0.085, wide: 0.16 }, deep: 0.9 },
  balls: ['ball_pink', 'ball_mint', 'ball_gold', 'ball_blue'] as readonly BowlProp[],
} as const;

/** The quiet life: a ball rolls down the live lane and the pins fly, and the neon breathes. */
export const BOWL_LIFE = {
  everyS: [6, 11] as readonly [number, number],
  rollS: 1.7,
  fallS: 0.9,
  downS: 1.3,
  setS: 0.7,
  neonS: 3.1,
  glow: 0.34,
  /** A splash nearer than this to the pins (logical px) sends the next ball down at once. */
  wakeNear: 130,
} as const;

/** The alley at league night: the lamps are warm, the neon pink and mint. */
export const BOWLING_LIGHT: LightRow = {
  time: 'night',
  near: {
    key: { x: -0.4, y: 0.8, z: 0.55 },
    keyColour: 0xffe9c8,
    fill: 0xc4e4ee,
    rim: 0xff9cc4,
    ground: 0xd9a468,
    fog: 0x5f9aa0,
    fogShare: 0.04,
    shadow: 0x2c3558,
    inkLit: 0x4c2c4a,
    inkDeep: 0x1d1c40,
  },
  stage: {
    sun: [1.02, 0.97, 0.93],
    sky: [1, 0.98, 1],
    haze: [0.42, 0.6, 0.62],
    shadow: [0.13, 0.12, 0.26],
    ray: [1.1, 0.85, 0.7],
  },
};

/** The alley's air: two lamp cones, a low shine over the boards, neon motes and a little league confetti. */
export const BOWLING_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.82, 0.6],
    glow: { x: 0, y: 0.62, size: 0.62, alpha: 0.26, z: -2 },
    beams: [
      { x: -0.62, w: 0.24, z: -0.85, a: 0.6, lean: 0.16 },
      { x: 0.4, w: 0.2, z: -0.7, a: 0.42, lean: -0.12 },
    ],
    alpha: 0.6,
    topShare: 0.7,
  },
  DAPPLE: null,
  MIST: { cards: [{ z: -1.5, h: 0.035, a: 0.3, speed: 0.004 }], colour: [1, 0.78, 0.82] },
  FLOATERS: {
    motes: { full: 30, low: 10, size: [3, 7] },
    petals: { full: 6, low: 2, size: [8, 13] },
    moteColour: [1, 0.86, 0.78],
    petalColours: [
      [1, 0.45, 0.66],
      [0.5, 0.92, 0.76],
      [1, 0.79, 0.24],
    ],
  },
  SCREEN: { edge: 0.42, shade: [0.06, 0.08, 0.18], warm: [1, 0.72, 0.6], warmAmount: 0.12, coolAmount: 0.12, grain: 0.02 },
};
