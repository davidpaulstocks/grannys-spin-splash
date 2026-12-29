/**
 * Every number of the Toy Shop's diorama (docs/WORLD_TOYSHOP_2026-12-30.md): the switch, the atlas of painted props, where each stands, the shelf wall
 * that takes the fence's place, the floor, the wall and the shop's air. Placed as the Garden's flats are: `x` in half-widths of the view at rest,
 * `z` a share of the eye's distance, `h` the seen height as a share of the view's height, `lift` the foot's height in its own heights.
 */

import type { AirLook } from '../../look/air/air.data';

/** The kill switch: false and the Toy Shop keeps its painted backdrop. `?toystage=0` does the same in a test-link build. */
export const TOYSTAGE_ON = true;
export const TOYSTAGE_PARAM = 'toystage';

/** The atlas of props: where each is painted, [x, y, w, h] in px of `TOY_SIZE`. */
export const TOY_SIZE = { w: 1536, h: 1024 } as const;
export const TOY_BOXES = {
  shelf_a: [4, 4, 372, 296],
  shelf_b: [384, 4, 372, 296],
  window: [764, 4, 300, 384],
  bunting: [1072, 4, 456, 120],
  lights: [1072, 132, 456, 70],
  beam: [1072, 210, 456, 84],
  blocks: [4, 308, 230, 262],
  horse: [242, 308, 262, 282],
  teddy: [512, 308, 210, 250],
  presents: [730, 308, 230, 210],
  balloons: [968, 308, 150, 270],
  ball: [1126, 308, 140, 140],
  top: [1274, 308, 120, 150],
  drum: [1402, 308, 126, 130],
  train: [4, 598, 320, 150],
  brick: [332, 598, 210, 170],
  track: [550, 598, 420, 200],
  rug: [978, 598, 550, 300],
  jack: [4, 776, 150, 200],
  mobile: [162, 776, 160, 260],
  soldier: [330, 776, 100, 220],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type ToyProp = keyof typeof TOY_BOXES;

/** What lies on the floor rather than stands on it. */
export const TOY_FLAT: ReadonlySet<ToyProp> = new Set<ToyProp>(['track', 'rug']);

export interface ToyPlace {
  readonly prop: ToyProp;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  readonly lit?: number;
  /** How far the draught moves its top (as the Garden's wind moves a bush). */
  readonly sway?: number;
  readonly lift?: number;
  /** Left out on a slow device. */
  readonly extra?: boolean;
}

export const TOY_TALL: readonly ToyPlace[] = [
  { prop: 'window', x: 0.2, z: -2, h: 0.2, lift: 0.55, lit: 1.08 },
  { prop: 'bunting', x: 0, z: -1.45, h: 0.12, lift: 3.4, sway: 0.2 },
  { prop: 'lights', x: 0.05, z: -1.05, h: 0.085, lift: 4.3, sway: 0.15 },
  { prop: 'rug', x: 0.02, z: -0.2, h: 0.2, lit: 0.95 },
  { prop: 'track', x: -0.1, z: 0.12, h: 0.13, lit: 0.95, extra: true },
  { prop: 'blocks', x: -0.88, z: -0.4, h: 0.2 },
  { prop: 'horse', x: 0.86, z: -0.32, h: 0.2, flip: true },
  { prop: 'balloons', x: -0.5, z: -0.5, h: 0.17, lift: 0.1, sway: 0.5 },
  { prop: 'presents', x: 0.55, z: -0.56, h: 0.07 },
  { prop: 'drum', x: -0.62, z: -0.1, h: 0.065, extra: true },
  { prop: 'teddy', x: 0.92, z: 0.2, h: 0.17, lit: 0.82 },
  { prop: 'brick', x: -0.92, z: 0.3, h: 0.1, lit: 0.78 },
  { prop: 'top', x: 0.58, z: 0.04, h: 0.06, extra: true },
  { prop: 'soldier', x: -0.28, z: -0.34, h: 0.1, extra: true },
];

export const TOY_WIDE: readonly ToyPlace[] = [
  { prop: 'window', x: 0.15, z: -2, h: 0.3, lift: 0.5, lit: 1.08 },
  { prop: 'bunting', x: 0, z: -1.45, h: 0.15, lift: 3.4, sway: 0.2 },
  { prop: 'lights', x: 0, z: -1.05, h: 0.1, lift: 4.3, sway: 0.15 },
  { prop: 'rug', x: 0.02, z: -0.2, h: 0.28, lit: 0.95 },
  { prop: 'track', x: -0.1, z: 0.12, h: 0.18, lit: 0.95, extra: true },
  { prop: 'blocks', x: -0.9, z: -0.5, h: 0.32 },
  { prop: 'horse', x: 0.88, z: -0.45, h: 0.32, flip: true },
  { prop: 'balloons', x: -0.55, z: -0.6, h: 0.26, lift: 0.1, sway: 0.5 },
  { prop: 'presents', x: 0.55, z: -0.62, h: 0.11 },
  { prop: 'drum', x: -0.6, z: -0.12, h: 0.1, extra: true },
  { prop: 'teddy', x: 0.95, z: 0.1, h: 0.26, lit: 0.82 },
  { prop: 'brick', x: -0.95, z: 0.22, h: 0.15, lit: 0.78 },
  { prop: 'top', x: 0.6, z: 0.02, h: 0.09, extra: true },
  { prop: 'soldier', x: -0.3, z: -0.4, h: 0.15, extra: true },
];

/** The shelf wall that stands where the Garden's fence does: its sections' seen height (share of the view's height) and the order of its two looks, and each one's own height and light. */
export const TOY_SHELVES = {
  tall: 0.2,
  wide: 0.3,
  parts: ['shelf_a', 'shelf_b', 'shelf_b', 'shelf_a', 'shelf_a', 'shelf_b'],
  heights: [1, 0.96, 1.03, 0.98, 1.02, 0.95],
  lights: [1, 0.94, 1.03, 0.97, 1.01],
} as const;

/** The wall and the floor, as baked. */
export const TOY_WALL = { stripes: 5, tilePx: 128 } as const;
export const TOY_FLOOR = { planks: 6, tilePx: 256 } as const;

/** The shop's air: a window's golden beams from the upper left, a floor haze, specks of dust and paper confetti. */
export const TOY_AIR: AirLook = {
  SUN: {
    colour: [1, 0.86, 0.55],
    glow: { x: -0.1, y: 0.5, size: 0.7, alpha: 0.4, z: -2 },
    beams: [
      { x: -0.45, w: 0.2, z: -0.7, a: 0.9, lean: 0.5 },
      { x: -0.1, w: 0.14, z: -0.5, a: 0.55, lean: 0.46 },
      { x: 0.3, w: 0.16, z: -0.36, a: 0.35, lean: 0.4 },
    ],
    alpha: 0.7,
    topShare: 0.7,
  },
  DAPPLE: null,
  MIST: {
    cards: [{ z: -1.2, h: 0.04, a: 0.35, speed: 0.004 }],
    colour: [1, 0.92, 0.82],
  },
  FLOATERS: {
    motes: { full: 40, low: 12, size: [3, 7] },
    petals: { full: 10, low: 4, size: [9, 15] },
    moteColour: [1, 0.92, 0.7],
    petalColours: [
      [1, 0.42, 0.66],
      [0.3, 0.7, 0.9],
      [1, 0.79, 0.24],
      [0.5, 0.85, 0.66],
    ],
  },
  SCREEN: {
    edge: 0.4,
    shade: [0.12, 0.07, 0.16],
    warm: [1, 0.78, 0.5],
    warmAmount: 0.16,
    coolAmount: 0.14,
    grain: 0.02,
  },
};
