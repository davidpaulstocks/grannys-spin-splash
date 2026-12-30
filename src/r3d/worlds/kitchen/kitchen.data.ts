/**
 * Every number of the Kitchen's 3D stage (docs/WORLD_KITCHEN_2026-12-30.md): a morning kitchen seen from the floor, a paper theatre
 * like the Garden's. Lengths are shares as in `diorama/diorama.data.ts`: `x` in half-widths of the view as seen at rest, `z` a share
 * of the eye's distance (behind the play plane is negative), `h` the seen height as a share of the view's height. The set is painted at
 * load on a canvas (nothing is downloaded). One switch takes it all away (`?kitchen=0` in a test-link build).
 */

import { featureOn } from '../../../systems/featureSwitch';
import type { AirSpec } from '../airSpec';

/** The kill switch: false and the Kitchen is the painted backdrop again. */
export const KITCHEN_3D_ON = true;
export const KITCHEN_PARAM = 'kitchen';
export const kitchenOn = (): boolean => featureOn(KITCHEN_PARAM, KITCHEN_3D_ON);

/** The picture's own ink and the few colours of the set (sRGB hex). The wall and floor sit back: low in saturation, so the creatures read. */
export const KC = {
  ink: '#1f2138',
  wallA: '#f1e1cc',
  wallB: '#ecd8c2',
  grout: '#d9c2a8',
  trim: '#e07a5a',
  floorA: '#c5cfb5',
  floorB: '#e9e1c9',
  cab: '#5f9ea0',
  cabDark: '#437c80',
  cabLight: '#86bcbc',
  top: '#f1e8d4',
  topDark: '#d5c7a8',
  knob: '#f0c15a',
  wood: '#b98250',
  woodDark: '#8a5a38',
  copper: '#d1824b',
  copperDark: '#9c5a30',
  steel: '#b9c0cd',
  steelDark: '#8790a3',
  cream: '#f6efe0',
  tomato: '#d8434e',
  butter: '#f3cf64',
  leaf: '#7fb069',
  leafDark: '#4f7f46',
  sky: '#bfe3f2',
  gingham: '#d8434e',
} as const;

/** The wall: tile height as a share of the view's, the plane's depth, and the tiles' look. */
export const WALL = {
  z: -1,
  tile: { tall: 0.052, wide: 0.075 },
  /** The wall's brightness at the foot, at the top, and under the upper cabinets (1 as painted). */
  foot: 0.96,
  top: 0.78,
  /** Each tile's own light, so a tiled wall is never flat. */
  jitter: 0.07,
  /** How far the top of the wall is dimmed from the window's side to the far side. */
  side: 0.12,
} as const;

/** The floor: one tile as a share of the view's width, and how far under the eye's distance it runs. */
export const FLOOR3 = {
  tile: { tall: 0.19, wide: 0.1 },
  far: -1.0,
  near: 0.62,
  jitter: 0.05,
} as const;

/** The run of cabinets along the wall (where the Garden has its fence). */
export const COUNTER = {
  z: -0.74,
  h: { tall: 0.2, wide: 0.32 },
  /** The share of a cabinet's height that is the worktop and how far up its top surface starts. */
  topShare: 0.86,
  /** Modules in order, repeated along the run. */
  modules: ['cabA', 'cabB', 'cabC', 'cabA', 'cabD', 'cabB'] as readonly string[],
  /** Each module's own width to its height. */
  wide: 0.75,
  lit: [1, 0.96, 1.02, 0.97, 1, 0.94, 1.03] as readonly number[],
} as const;

/** The wall units, hanging at the top. */
export const UPPER = {
  z: -0.97,
  /** The seen height of the foot (share of the half height above the middle) and the unit's seen height share. */
  foot: { tall: 0.66, wide: 0.52 },
  h: { tall: 0.17, wide: 0.26 },
  modules: ['upA', 'upB', 'upA', 'upA', 'upB'] as readonly string[],
} as const;

export const WINDOW = {
  x: -0.42,
  z: -0.99,
  seen: { tall: 0.4, wide: 0.28 },
  h: { tall: 0.25, wide: 0.4 },
} as const;

export interface KitchenThing {
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  /** On the counter's worktop (its foot stands there). */
  readonly top?: boolean;
  /** Left out on a slow device. */
  readonly extra?: boolean;
  readonly lit?: number;
  readonly turn?: number;
}

/** What stands on the worktop. */
export const ON_TOP: readonly KitchenThing[] = [
  { name: 'kettle', x: -0.8, z: -0.76, h: 0.07, top: true },
  { name: 'jars', x: -0.28, z: -0.76, h: 0.07, top: true },
  { name: 'utensils', x: 0.08, z: -0.76, h: 0.08, top: true, extra: true },
  { name: 'fruit', x: 0.42, z: -0.76, h: 0.055, top: true },
  { name: 'toaster', x: 0.82, z: -0.76, h: 0.055, top: true, flip: true },
  { name: 'breadbin', x: -0.54, z: -0.76, h: 0.05, top: true, extra: true },
  { name: 'pot', x: 0.64, z: -0.76, h: 0.055, top: true, extra: true },
];
export const ON_TOP_WIDE: readonly KitchenThing[] = ON_TOP.map((t) => ({ ...t, h: t.h * 1.62 }));

/** What hangs from the rail and the wall (foot as seen above the middle). */
export const HANGING = {
  z: -0.96,
  railSeen: { tall: 0.5, wide: 0.46 },
  items: [
    { name: 'hPan', x: 0.46, h: 0.11 },
    { name: 'hLadle', x: 0.62, h: 0.1 },
    { name: 'hWhisk', x: 0.74, h: 0.085 },
    { name: 'hColander', x: 0.9, h: 0.075 },
    { name: 'towel', x: 0.18, h: 0.09 },
  ] as readonly { name: string; x: number; h: number }[],
} as const;

/** What stands on the floor, off the middle (the middle is the launcher's and the aim's). */
export const ON_FLOOR: readonly KitchenThing[] = [
  { name: 'stool', x: -0.9, z: -0.36, h: 0.115 },
  { name: 'bin', x: 0.92, z: -0.4, h: 0.1 },
  { name: 'stackpots', x: -0.66, z: -0.1, h: 0.095, extra: true },
  { name: 'sack', x: 0.74, z: -0.04, h: 0.065, extra: true },
  { name: 'basket', x: -0.96, z: 0.18, h: 0.08, extra: true },
  { name: 'broom', x: 1.02, z: 0.2, h: 0.17, extra: true, flip: true },
];
export const ON_FLOOR_WIDE: readonly KitchenThing[] = ON_FLOOR.map((t) => ({ ...t, h: t.h * 1.6 }));

/** Things lying on the floor (cards laid flat): name, x, z, width share of the view's. */
export const LYING: readonly { name: string; x: number; z: number; w: number; rot?: number }[] = [
  { name: 'rug', x: 0.62, z: 0.16, w: 0.34, rot: 0.1 },
  { name: 'peas', x: -0.28, z: -0.22, w: 0.1, rot: 0.6 },
  { name: 'eggshell', x: 0.12, z: -0.34, w: 0.06, rot: -0.4 },
  { name: 'peas', x: 0.3, z: 0.06, w: 0.08, rot: -0.3 },
];

/** Soft dark under things: opacity and how wide a thing's shade is against its width. */
export const SHADE = { thing: 0.34, counter: 0.5 } as const;

/** The air: a bright window's beams, steam rising low in the room, floating flour. */
export const KITCHEN_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.92, 0.66],
    glow: { x: -0.42, y: 0.4, size: 0.55, alpha: 0.32, z: -1.05 },
    beams: [
      { x: -0.62, w: 0.2, z: -0.5, a: 0.8, lean: 0.62 },
      { x: -0.34, w: 0.15, z: -0.42, a: 0.62, lean: 0.58 },
      { x: -0.12, w: 0.12, z: -0.36, a: 0.42, lean: 0.55 },
    ],
    alpha: 0.7,
    topShare: 0.55,
  },
  MIST: {
    cards: [
      { z: -0.9, h: 0.05, a: 0.34, speed: 0.004 },
      { z: -0.6, h: 0.04, a: 0.26, speed: -0.005 },
    ],
    colour: [1, 0.96, 0.86],
  },
  DAPPLE: {
    zFrom: 0.04,
    zTo: 0.6,
    scale: 380,
    drift: [0.006, 0.002],
    shade: [0.1, 0.16, 0.18],
    alpha: 0.2,
    clear: 0.24,
    lit: [1, 0.92, 0.7],
    litAlpha: 0.05,
  },
  FLOATERS: {
    motes: { full: 40, low: 12, size: [2.6, 6.4] },
    petals: { full: 0, low: 0, size: [13, 21] },
    moteColour: [1, 0.96, 0.82],
    petalColours: [[1, 1, 1]],
  },
  SCREEN: {
    edge: 0.4,
    shade: [0.1, 0.07, 0.06],
    warm: [1, 0.8, 0.5],
    warmAmount: 0.16,
    coolAmount: 0.14,
    grain: 0.02,
  },
};

/** The mouse in its hole and the steam from the kettle (scenery: no hit, no aim, no cost but a quad each). */
export const KITCHEN_LIFE = {
  mouse: { x: 0.2, z: -0.7, size: 0.05, peekS: [5, 9], lookS: 2.2, wakeNear: 170 },
  steam: { x: -0.8, z: -0.77, puffs: 3, riseS: 2.8, size: 0.03 },
} as const;

/** One dice's seed: the same kitchen every time. */
export const KITCHEN_SEED = 6203;
