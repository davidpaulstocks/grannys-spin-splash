/**
 * Every number of the Disco's 3D stage (docs/WORLD_DISCO_2026-12-30.md): the switch, the atlas of painted props, where each stands, the wall of
 * speakers that takes the fence's place, the floor of lit tiles, the light rig's beams, the mirror ball and the room's air. Placed as the Garden's
 * flats are: `x` in half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is negative), `h` the seen height as
 * a share of the view's height, `lift` the foot's height in its own heights. Everything is painted at load: nothing is downloaded.
 */

import type { AirSpec } from '../airSpec';
import type { SetProp } from '../propSet';

/** The kill switch: false and the Disco keeps its painted backdrop. `?discostage=0` does the same in a test-link build. */
export const DISCO_STAGE_ON = true;
export const DISCO_STAGE_PARAM = 'discostage';

/** The room's colours. The wall and floor sit back (dark and quiet), so the creatures and the water read. */
export const DC = {
  ink: '#1f1a3a',
  wall: '#7d2f72',
  wallDark: '#4f1f55',
  wallLight: '#a8428c',
  cabinet: '#5a4ca2',
  cabinetDark: '#3d3478',
  cone: '#8d84c6',
  coneDark: '#29224f',
  chrome: '#cdd3ea',
  chromeDark: '#8c93b8',
  pink: '#ff5fa8',
  cyan: '#54d0ee',
  gold: '#ffc93c',
  mint: '#7fe0b4',
  violet: '#9a6cf0',
} as const;

export const DISCO_SIZE = { w: 1536, h: 896 } as const;
/** Where each prop is painted, [x, y, w, h] in px of `DISCO_SIZE`. */
export const DISCO_BOXES = {
  stack_a: [4, 4, 280, 300],
  stack_b: [292, 4, 280, 300],
  stack_c: [580, 4, 280, 300],
  booth: [868, 4, 420, 250],
  star: [1296, 4, 236, 262],
  truss: [4, 312, 900, 100],
  bunting: [4, 420, 700, 120],
  jukebox: [912, 270, 236, 336],
  tower: [1156, 274, 236, 372],
  table: [712, 420, 190, 230],
  record: [4, 548, 210, 210],
  pool: [222, 548, 320, 320],
  crate: [550, 658, 210, 170],
  amp: [768, 658, 230, 170],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type DiscoProp = keyof typeof DISCO_BOXES;

/** What lies on the floor rather than stands on it, and what hangs by its top. */
export const DISCO_FLAT: ReadonlySet<string> = new Set<DiscoProp>(['record', 'pool']);
export const DISCO_HANGERS: ReadonlySet<string> = new Set<DiscoProp>(['truss', 'bunting']);

export interface DiscoPlace extends SetProp {
  readonly prop: DiscoProp;
}

export const DISCO_TALL: readonly DiscoPlace[] = [
  { prop: 'bunting', x: 0, z: -1.5, h: 0.078, lift: 0.15, lit: 0.7, sway: 0.15 },
  { prop: 'truss', x: 0, z: -1.6, h: 0.056, lift: 0.85 },
  { prop: 'booth', x: 0.04, z: -0.56, h: 0.13 },
  { prop: 'tower', x: -0.93, z: -0.42, h: 0.23 },
  { prop: 'jukebox', x: 0.92, z: -0.36, h: 0.18 },
  { prop: 'star', x: -0.62, z: -0.54, h: 0.12, lit: 1.12 },
  { prop: 'table', x: 0.62, z: -0.5, h: 0.09, extra: true },
  { prop: 'pool', x: -0.05, z: -0.16, h: 0.3 },
  { prop: 'record', x: 0.72, z: 0.04, h: 0.06, extra: true },
  { prop: 'record', x: -0.7, z: -0.2, h: 0.05, flip: true, extra: true },
  { prop: 'crate', x: -0.98, z: -0.08, h: 0.07, lit: 0.85, extra: true },
  { prop: 'amp', x: 0.99, z: 0.02, h: 0.07, lit: 0.8, extra: true },
];

export const DISCO_WIDE: readonly DiscoPlace[] = [
  { prop: 'bunting', x: -0.9, z: -1.5, h: 0.1, lift: 0.25, lit: 0.7, sway: 0.15 },
  { prop: 'bunting', x: 0, z: -1.5, h: 0.1, lift: 0.25, lit: 0.7, sway: 0.15 },
  { prop: 'bunting', x: 0.9, z: -1.5, h: 0.1, lift: 0.25, lit: 0.7, sway: 0.15 },
  { prop: 'truss', x: -0.94, z: -1.6, h: 0.095, lift: 0.95 },
  { prop: 'truss', x: 0, z: -1.6, h: 0.095, lift: 0.95 },
  { prop: 'truss', x: 0.94, z: -1.6, h: 0.095, lift: 0.95 },
  { prop: 'booth', x: 0.03, z: -0.64, h: 0.2 },
  { prop: 'tower', x: -0.92, z: -0.5, h: 0.38 },
  { prop: 'jukebox', x: 0.9, z: -0.46, h: 0.3 },
  { prop: 'star', x: -0.62, z: -0.62, h: 0.19, lit: 1.12 },
  { prop: 'table', x: 0.6, z: -0.6, h: 0.14, extra: true },
  { prop: 'pool', x: -0.02, z: -0.18, h: 0.4 },
  { prop: 'record', x: 0.66, z: 0.04, h: 0.09, extra: true },
  { prop: 'record', x: -0.62, z: -0.2, h: 0.08, flip: true, extra: true },
  { prop: 'crate', x: -0.95, z: -0.12, h: 0.11, lit: 0.85, extra: true },
  { prop: 'amp', x: 0.97, z: 0, h: 0.11, lit: 0.8, extra: true },
];

/** The wall of speakers where the Garden's fence stands: its sections' seen height, their order, each one's own height and light. */
export const DISCO_STACKS = {
  tall: 0.128,
  wide: 0.2,
  parts: ['stack_a', 'stack_c', 'stack_b', 'stack_a', 'stack_b', 'stack_c'],
  heights: [1, 0.86, 1.06, 0.94, 1.1, 0.88],
  lights: [0.9, 0.97, 0.86, 0.94, 0.9],
} as const;

export const DISCO_WALL = { z: -2.2, folds: 10, w: 512, h: 256 } as const;
/** The dance floor: one picture is this many tiles a side, and this many logical px wide on the ground. */
export const DISCO_FLOOR = { px: 512, tiles: 4, ground: 440 } as const;

/** The coloured beams of the rig, from the truss to the floor: where each lamp hangs and lands (half-widths), its depth, its width (a share of the view), strength and colour. */
export const DISCO_BEAMS: readonly { from: number; to: number; z: number; w: number; a: number; rgb: readonly [number, number, number] }[] = [
  { from: -0.7, to: -0.15, z: -0.9, w: 0.2, a: 0.8, rgb: [1.25, 0.32, 0.5] },
  { from: -0.3, to: -0.75, z: -0.82, w: 0.16, a: 0.7, rgb: [0.35, 0.95, 0.72] },
  { from: 0.3, to: 0.7, z: -0.86, w: 0.18, a: 0.72, rgb: [1.2, 0.85, 0.16] },
  { from: 0.72, to: 0.2, z: -0.78, w: 0.18, a: 0.72, rgb: [0.75, 0.42, 0.85] },
];

/** What moves by itself: the turning mirror ball, the flecks of light it throws round the room and the tiles that light on the beat. */
export const DISCO_LIFE = {
  /** The tempo when no band is heard (the Disco's own). */
  bpm: 118,
  ball: { nx: { tall: 0.34, wide: 0.24 }, ny: { tall: 0.62, wide: 0.6 }, z: -0.96, r: { tall: 0.036, wide: 0.055 }, turnS: 9 },
  flecks: { z: -0.72, alpha: 0.3, driftS: 26, px: 256, n: 26 },
  tiles: { n: 14, low: 7, z: [-6, 0] as readonly [number, number], reach: 3, alpha: 0.5, splash: 0.9 },
} as const;

/** The room's air: a pink glow over the floor, a floor haze as from a smoke machine, floating glitter. */
export const DISCO_AIR: AirSpec = {
  SUN: {
    colour: [0.9, 0.55, 0.9],
    glow: { x: 0.05, y: 0.42, size: 0.8, alpha: 0.32, z: -2 },
    beams: [
      { x: -0.1, w: 0.2, z: -0.66, a: 0.45, lean: 0.12 },
      { x: 0.2, w: 0.14, z: -0.5, a: 0.3, lean: -0.16 },
    ],
    alpha: 0.42,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -1.1, h: 0.06, a: 0.4, speed: 0.006 },
      { z: -0.5, h: 0.03, a: 0.22, speed: -0.004 },
    ],
    colour: [0.62, 0.45, 0.86],
  },
  FLOATERS: {
    motes: { full: 34, low: 10, size: [3, 6] },
    petals: { full: 8, low: 3, size: [7, 11] },
    moteColour: [1, 0.86, 1],
    petalColours: [
      [1, 0.45, 0.72],
      [0.4, 0.84, 0.95],
      [1, 0.82, 0.35],
    ],
  },
  SCREEN: {
    edge: 0.46,
    shade: [0.07, 0.04, 0.16],
    warm: [1, 0.62, 0.86],
    warmAmount: 0.12,
    coolAmount: 0.16,
    grain: 0.02,
  },
};
