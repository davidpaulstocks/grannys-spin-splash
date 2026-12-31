/**
 * Every number of the Car's diorama (docs/WORLD_CAR_2026-12-30.md): the cabin seen from the back seat, the road in its windscreen, the
 * atlases, what stands where and the cabin's air. `x` is in half-widths of the view at rest, `z` a share of the eye's distance (behind
 * the play plane is negative), heights are shares of the view's height as seen.
 */

import type { AirSpec } from '../airSpec';
import type { SetProp } from '../propSet';

type Box = readonly [number, number, number, number];
interface Pair { readonly tall: number; readonly wide: number }

/** The still set's atlas: where each thing is painted, [x, y, w, h] in px of `CAR_SIZE`. */
export const CAR_SIZE = { w: 1536, h: 1024 } as const;
export const CAR_BOXES = {
  seat_l: [4, 4, 330, 400],
  seat_r: [342, 4, 330, 400],
  gauges: [680, 4, 300, 130],
  radio: [680, 142, 250, 200],
  vent: [938, 142, 150, 90],
  glove: [988, 4, 340, 130],
  console: [1096, 142, 232, 150],
  gear: [1336, 4, 90, 170],
  cola: [1434, 4, 98, 170],
  bag: [680, 350, 230, 270],
  cooler: [918, 350, 260, 220],
  ball: [1186, 350, 150, 150],
  atlas: [4, 412, 330, 210],
  mat: [4, 630, 620, 300],
  wrappers: [342, 412, 250, 140],
} as const satisfies Readonly<Record<string, Box>>;
export type CarProp = keyof typeof CAR_BOXES;

/** What lies on the floor. */
export const CAR_FLAT: ReadonlySet<string> = new Set<CarProp>(['mat', 'atlas', 'wrappers']);

export interface CarPlace extends SetProp {
  readonly prop: CarProp;
}

/** The loose things of a long drive, on the floor of the back. */
export const CAR_TALL: readonly CarPlace[] = [
  { prop: 'mat', x: 0.02, z: -0.2, h: 0.17 },
  { prop: 'atlas', x: -0.5, z: 0.1, h: 0.11, lit: 1.02, extra: true },
  { prop: 'cooler', x: 0.84, z: -0.14, h: 0.085 },
  { prop: 'bag', x: -0.8, z: -0.3, h: 0.115 },
  { prop: 'cola', x: 0.62, z: 0.02, h: 0.075, extra: true },
  { prop: 'ball', x: -0.8, z: 0.1, h: 0.055, extra: true },
  { prop: 'wrappers', x: 0.45, z: 0.16, h: 0.07, extra: true },
];

export const CAR_WIDE: readonly CarPlace[] = [
  { prop: 'mat', x: 0.02, z: -0.2, h: 0.34 },
  { prop: 'atlas', x: -0.42, z: 0.1, h: 0.15, lit: 1.02, extra: true },
  { prop: 'cooler', x: 0.84, z: -0.2, h: 0.17 },
  { prop: 'bag', x: -0.88, z: -0.24, h: 0.22 },
  { prop: 'cola', x: 0.66, z: -0.08, h: 0.13, extra: true },
  { prop: 'ball', x: -0.7, z: 0, h: 0.09, extra: true },
  { prop: 'wrappers', x: 0.4, z: 0.14, h: 0.1, extra: true },
];

/**
 * The cabin: how wide it is inside (half-widths of the view at the play plane), where the glass stands, how high the dashboard is seen
 * (over its own foot, where the Garden's fence stands), where the roof meets the glass, and the A-pillars.
 */
export const CABIN = {
  half: { tall: 2.62, wide: 2.62 },
  glassZ: -2.2,
  dash: { tall: 0.088, wide: 0.132 },
  roof: { tall: 0.432, wide: 0.487 },
  /** A pillar's width at the glass, a share of the glass's half width. */
  pillar: 0.13,
  /** The share of the dashboard's front that is the dark well under it. */
  well: 0.2,
} as const;

/** What is set in the dashboard's front: `x` seen half-widths, `y` and `h` shares of the front's height (from its foot). */
export const DASH: readonly { readonly prop: CarProp; readonly x: number; readonly y: number; readonly h: number }[] = [
  { prop: 'gauges', x: -0.46, y: 0.6, h: 0.62 },
  { prop: 'radio', x: 0.02, y: 0.53, h: 0.8 },
  { prop: 'vent', x: -0.21, y: 0.72, h: 0.36 },
  { prop: 'vent', x: 0.24, y: 0.72, h: 0.36 },
  { prop: 'glove', x: 0.58, y: 0.56, h: 0.6 },
];

/** The two front seats and the box between them: solids. `deep` is a share of their own height. */
export const SEATS = {
  z: -0.72,
  h: { tall: 0.172, wide: 0.3 } as Pair,
  x: { tall: 0.84, wide: 0.7 } as Pair,
  deep: 0.42,
  /** The share of the picture that is the headrest (no side to it). */
  head: 0.27,
} as const;
export const CONSOLE = { x: 0.06, from: -1.5, z: -0.98, h: { tall: 0.036, wide: 0.06 } as Pair, gear: 1.7 } as const;

/** The carpet and the lining, as baked: px of one tile. */
export const CARPET = { px: 256, tile: 300, loops: 2600 } as const;
export const LINING = { px: 256 } as const;

/** What goes by outside, and what hangs inside the glass: its own atlas. */
export const VIEW_SIZE = { w: 1024, h: 512 } as const;
export const VIEW_BOXES = {
  tree: [4, 4, 170, 230],
  pine: [182, 4, 130, 230],
  turn: [320, 4, 130, 180],
  cone_sign: [458, 4, 130, 180],
  board: [596, 4, 250, 190],
  bale: [854, 4, 160, 120],
  cow: [854, 132, 166, 120],
  wheel: [4, 242, 250, 250],
  mirror: [262, 242, 280, 100],
  freshener: [550, 202, 100, 250],
  visor: [658, 202, 188, 90],
  pillar: [262, 350, 64, 140],
  glare: [334, 350, 200, 140],
} as const satisfies Readonly<Record<string, Box>>;
export type ViewProp = keyof typeof VIEW_BOXES;

/** The road in the windscreen. Lengths along the road are in glass-foot distances: 1 is where the bonnet would be. */
export const ROAD = {
  /** Where the skyline is, a share of the glass's height from its foot. */
  horizon: 0.4,
  rows: 26,
  /** Half the road at the glass's foot, a share of the glass's half width, and the road's share of its picture. */
  half: 0.62,
  share: 0.32,
  tile: 0.5,
  /** Along the road, a second; how far the bends throw the skyline end; seconds of the two waves they are made of. */
  speed: 1.7,
  bend: 0.62,
  waveS: [17, 7.3],
  far: 13,
} as const;

/** What stands by the road, in the order it goes by: which side, how far off the middle, how tall (glass heights at distance 1). */
export const PASSING: readonly { readonly prop: ViewProp; readonly side: 1 | -1; readonly off: number; readonly h: number }[] = [
  { prop: 'tree', side: 1, off: 1.35, h: 1.5 },
  { prop: 'turn', side: -1, off: 1.0, h: 0.72 },
  { prop: 'pine', side: -1, off: 1.6, h: 1.4 },
  { prop: 'board', side: 1, off: 1.4, h: 1.0 },
  { prop: 'cow', side: -1, off: 1.5, h: 0.5 },
  { prop: 'pine', side: 1, off: 1.5, h: 1.25 },
  { prop: 'cone_sign', side: 1, off: 1.0, h: 0.72 },
  { prop: 'tree', side: -1, off: 1.4, h: 1.45 },
  { prop: 'bale', side: 1, off: 1.5, h: 0.42 },
];

/** Inside the glass: the wheel, the mirror, the pine that swings from it, the visors. Seen sizes, shares of the view's height; `y` from the glass's foot in glass heights. */
export const HANGS = {
  wheel: { x: -0.46, y: 0.02, h: { tall: 0.082, wide: 0.135 } as Pair, turn: 0.9 },
  mirror: { x: 0.1, y: 0.86, h: { tall: 0.03, wide: 0.05 } as Pair },
  freshener: { x: 0.1, h: { tall: 0.07, wide: 0.1 } as Pair, spring: 26, drag: 1.5, push: 9, kick: 7, near: 90 },
  visor: { x: 0.55, h: { tall: 0.026, wide: 0.044 } as Pair },
} as const;

/** The cabin's air: low honey sun through the windscreen, dust turning in it. */
export const CAR_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.86, 0.56],
    glow: { x: 0.35, y: 0.36, size: 0.8, alpha: 0.42, z: -1.95 },
    beams: [
      { x: 0.5, w: 0.26, z: -0.95, a: 0.8, lean: -0.7 },
      { x: 0.1, w: 0.2, z: -0.7, a: 0.55, lean: -0.62 },
      { x: -0.36, w: 0.22, z: -0.5, a: 0.38, lean: -0.55 },
    ],
    alpha: 0.6,
    topShare: 0.7,
  },
  DAPPLE: null,
  MIST: { cards: [{ z: -1.2, h: 0.03, a: 0.2, speed: 0.003 }], colour: [1, 0.9, 0.76] },
  FLOATERS: {
    motes: { full: 34, low: 12, size: [3, 7] },
    petals: { full: 5, low: 2, size: [6, 10] },
    moteColour: [1, 0.92, 0.7],
    petalColours: [
      [1, 0.86, 0.5],
      [0.98, 0.94, 0.86],
    ],
  },
  SCREEN: {
    edge: 0.36,
    shade: [0.12, 0.08, 0.2],
    warm: [1, 0.82, 0.55],
    warmAmount: 0.13,
    coolAmount: 0.1,
    grain: 0.018,
  },
};
