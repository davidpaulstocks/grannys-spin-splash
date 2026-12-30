/**
 * Every number of the Office's diorama (docs/WORLD_OFFICE_2026-12-30.md): the switch, the atlas of painted props, where each stands, the row of
 * cubicle screens that takes the fence's place, the carpet, the wall and the room's air. Placed as the Garden's flats are: `x` in half-widths of
 * the view at rest, `z` a share of the eye's distance, `h` the seen height as a share of the view's height, `lift` the foot's height in its own heights.
 */

import type { AirSpec } from '../airSpec';
import type { SetProp } from '../propSet';

/** The kill switch: `?officestage=0` in a test-link build puts the Office back to its painted backdrop. */
export const OFFICE_PARAM = 'officestage';

/** The atlas of props: where each is painted, [x, y, w, h] in px of `OFFICE_SIZE`. */
export const OFFICE_SIZE = { w: 1536, h: 1024 } as const;
export const OFFICE_BOXES = {
  screen_a: [4, 4, 372, 250],
  screen_b: [384, 4, 372, 250],
  window: [764, 4, 420, 330],
  clock: [1192, 4, 130, 130],
  board: [1330, 4, 198, 150],
  plant: [1192, 258, 170, 250],
  coats: [1370, 258, 150, 330],
  desk: [4, 262, 420, 310],
  cabinet: [432, 262, 190, 310],
  cooler: [630, 342, 150, 330],
  bin: [790, 342, 150, 190],
  papers: [950, 342, 230, 150],
  mat: [4, 580, 520, 260],
  boxes: [540, 690, 220, 210],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type OfficeProp = keyof typeof OFFICE_BOXES;

/** What lies on the floor. */
export const OFFICE_FLAT: ReadonlySet<string> = new Set<OfficeProp>(['papers', 'mat']);

export interface OfficePlace extends SetProp {
  readonly prop: OfficeProp;
}

export const OFFICE_TALL: readonly OfficePlace[] = [
  { prop: 'window', x: -0.48, z: -2, h: 0.165, lift: 0.2, lit: 1.1 },
  { prop: 'window', x: 0.66, z: -2, h: 0.165, lift: 0.2, lit: 1.06, flip: true },
  { prop: 'clock', x: 0.09, z: -1.98, h: 0.046, lift: 2.1 },
  { prop: 'mat', x: 0.04, z: -0.16, h: 0.2, lit: 0.98 },
  { prop: 'papers', x: -0.5, z: 0.1, h: 0.09, lit: 1.02, extra: true },
  { prop: 'desk', x: -0.66, z: -0.62, h: 0.15 },
  { prop: 'cabinet', x: 0.9, z: -0.66, h: 0.16 },
  { prop: 'cooler', x: 0.55, z: -0.72, h: 0.16 },
  { prop: 'plant', x: 0.95, z: -0.26, h: 0.15, sway: 0.25 },
  { prop: 'coats', x: -0.9, z: -0.3, h: 0.21, sway: 0.08 },
  { prop: 'bin', x: -0.72, z: -0.12, h: 0.075, extra: true },
  { prop: 'boxes', x: 0.86, z: 0.02, h: 0.08, extra: true, lit: 0.95 },
];

export const OFFICE_WIDE: readonly OfficePlace[] = [
  { prop: 'window', x: -0.62, z: -2, h: 0.25, lift: 0.04, lit: 1.1 },
  { prop: 'window', x: 0.04, z: -2, h: 0.25, lift: 0.04, lit: 1.08, flip: true },
  { prop: 'window', x: 0.7, z: -2, h: 0.25, lift: 0.04, lit: 1.05 },
  { prop: 'clock', x: -0.29, z: -1.98, h: 0.075, lift: 1.5 },
  { prop: 'board', x: 0.37, z: -1.96, h: 0.1, lift: 1.05 },
  { prop: 'mat', x: 0.04, z: -0.16, h: 0.28, lit: 0.98 },
  { prop: 'papers', x: -0.4, z: 0.1, h: 0.13, lit: 1.02, extra: true },
  { prop: 'desk', x: -0.76, z: -0.68, h: 0.24 },
  { prop: 'cabinet', x: 0.72, z: -0.72, h: 0.25 },
  { prop: 'cooler', x: 0.5, z: -0.76, h: 0.25 },
  { prop: 'plant', x: 0.94, z: -0.4, h: 0.26, sway: 0.25 },
  { prop: 'coats', x: -0.96, z: -0.42, h: 0.34, sway: 0.08 },
  { prop: 'bin', x: -0.7, z: -0.2, h: 0.12, extra: true },
  { prop: 'boxes', x: 0.9, z: 0, h: 0.13, extra: true, lit: 0.95 },
];

/** The cubicle screens that stand where the Garden's fence does: their seen height (share of the view's height), the order of the two looks, each one's own height and light. */
export const OFFICE_SCREENS = {
  tall: 0.105,
  wide: 0.14,
  overlap: 0.97,
  parts: ['screen_a', 'screen_b', 'screen_a', 'screen_a', 'screen_b'],
  heights: [1, 1, 1.02, 1, 0.99],
  lights: [1, 0.96, 1.02, 0.98],
} as const;

/** The wall and the carpet, as baked: px of one tile; the share of the wall's picture that is above its rail; carpet squares a side. */
export const OFFICE_WALL = { px: 256, rail: 0.74, lines: 4 } as const;
export const OFFICE_FLOOR = { px: 256, squares: 2, tufts: 900 } as const;

/** The room's air: a pale morning through tall windows, falling in broad clean shafts, a little dust, and shreds of paper drifting down. */
export const OFFICE_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.95, 0.8],
    glow: { x: -0.35, y: 0.42, size: 0.75, alpha: 0.38, z: -1.95 },
    beams: [
      { x: -0.55, w: 0.26, z: -0.9, a: 0.8, lean: 0.62 },
      { x: -0.12, w: 0.2, z: -0.7, a: 0.5, lean: 0.6 },
      { x: 0.42, w: 0.24, z: -0.5, a: 0.4, lean: 0.58 },
    ],
    alpha: 0.6,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [{ z: -1.2, h: 0.035, a: 0.28, speed: 0.003 }],
    colour: [0.97, 0.96, 0.92],
  },
  FLOATERS: {
    motes: { full: 30, low: 10, size: [3, 6] },
    petals: { full: 12, low: 5, size: [8, 15] },
    moteColour: [1, 0.97, 0.86],
    petalColours: [
      [0.99, 0.98, 0.94],
      [0.93, 0.95, 1],
      [1, 0.94, 0.8],
    ],
  },
  SCREEN: {
    edge: 0.36,
    shade: [0.1, 0.1, 0.2],
    warm: [1, 0.86, 0.66],
    warmAmount: 0.12,
    coolAmount: 0.12,
    grain: 0.018,
  },
};
