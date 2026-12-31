/**
 * Every number of the Wild West's stage (docs/WORLD_SALOON_2026-12-30.md): the sheet of painted things, where each stands, the houses of
 * the street (each a solid box with a false front, a boardwalk and an awning), the desert behind. Placed as the Garden's flats are: `x` in
 * half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is negative), `h` a seen height as a share of
 * the view's height. The air is in `saloonAir.data.ts`.
 */

import type { SetProp } from '../propSet';

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  saloon: [4, 4, 520, 400],
  store: [532, 4, 380, 330],
  bank: [920, 4, 330, 350],
  hotel: [1258, 4, 274, 380],
  livery: [4, 412, 390, 320],
  planks: [402, 412, 128, 128],
  roof: [402, 548, 128, 128],
  deck: [402, 684, 384, 48],
  awning_red: [538, 412, 248, 64],
  awning_teal: [538, 484, 248, 64],
  awning_gold: [538, 556, 248, 64],
  skirt_red: [538, 628, 248, 22],
  skirt_teal: [538, 656, 248, 22],
  post: [794, 362, 26, 220],
  mesa_a: [4, 740, 480, 200],
  mesa_b: [492, 740, 420, 170],
  tower: [828, 362, 190, 340],
  wagon: [1026, 392, 350, 270],
  trough: [1026, 670, 240, 110],
  hitch: [1274, 670, 258, 120],
  barrels: [920, 788, 180, 170],
  wheel: [1108, 788, 150, 160],
  cactus: [1384, 392, 148, 250],
  bush: [1266, 798, 190, 110],
  hay: [492, 918, 190, 102],
  sacks: [690, 918, 180, 102],
  bunting: [4, 948, 330, 72],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type SaloonProp = keyof typeof BOXES;

/** What stands about the street, for an upright view and a sideways one (`extra`: left out on a slow device). */
type Placed = SetProp & { readonly prop: SaloonProp };
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'bunting', x: -0.43, z: -1.66, h: 0.036, lift: 1.95, sway: 0.2 },
  { prop: 'trough', x: -0.74, z: -1.24, h: 0.04 },
  { prop: 'hitch', x: 0.46, z: -1.34, h: 0.042 },
  { prop: 'barrels', x: 0.88, z: -1.2, h: 0.06 },
  { prop: 'bush', x: -0.96, z: -0.92, h: 0.036, sway: 0.1, extra: true },
  { prop: 'wheel', x: 0.97, z: -0.66, h: 0.064 },
  { prop: 'hay', x: -0.98, z: -0.5, h: 0.05 },
  { prop: 'cactus', x: 1.0, z: -0.16, h: 0.105, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'bunting', x: -0.165, z: -1.68, h: 0.07, lift: 1.0, sway: 0.2 },
  { prop: 'trough', x: -0.5, z: -1.24, h: 0.066 },
  { prop: 'hitch', x: 0.2, z: -1.32, h: 0.07 },
  { prop: 'barrels', x: 0.72, z: -1.2, h: 0.1 },
  { prop: 'sacks', x: -0.72, z: -1.16, h: 0.066, extra: true },
  { prop: 'bush', x: -0.88, z: -0.9, h: 0.07, sway: 0.1, extra: true },
  { prop: 'wheel', x: 0.9, z: -0.72, h: 0.115 },
  { prop: 'hay', x: -0.93, z: -0.5, h: 0.09 },
  { prop: 'cactus', x: 0.95, z: -0.2, h: 0.2, extra: true },
];

/** The open desert behind the street, farthest first. */
export const FAR_TALL: readonly Placed[] = [
  { prop: 'mesa_a', x: -0.52, z: -3.7, h: 0.1 },
  { prop: 'mesa_b', x: 0.5, z: -3.5, h: 0.066 },
  { prop: 'tower', x: -0.4, z: -2.3, h: 0.112 },
  { prop: 'bush', x: -0.42, z: -2.0, h: 0.018 },
];
export const FAR_WIDE: readonly Placed[] = [
  { prop: 'mesa_a', x: -0.34, z: -3.7, h: 0.15 },
  { prop: 'mesa_b', x: 0.36, z: -3.5, h: 0.12 },
  { prop: 'mesa_b', x: -0.9, z: -3.4, h: 0.12, flip: true },
  { prop: 'tower', x: -0.16, z: -2.35, h: 0.2 },
  { prop: 'wagon', x: -0.26, z: -1.86, h: 0.11 },
];

/** A house of the street: its painted front, the middle of its foot, its seen height, how far it turns to the middle of the street (degrees), its walls' colour, and its awning. */
export interface House {
  readonly front: SaloonProp;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly turn: number;
  readonly wall: readonly [number, number, number];
  readonly awning: SaloonProp | null;
  readonly skirt?: SaloonProp;
  readonly posts: number;
}
const TEAL = [0.5, 0.72, 0.7] as const;
const ROSE = [0.86, 0.6, 0.6] as const;
const CREAM = [0.94, 0.82, 0.64] as const;
const PLUM = [0.6, 0.48, 0.62] as const;
const BARN = [0.74, 0.44, 0.42] as const;
/** Farthest first. */
export const HOUSES_TALL: readonly House[] = [
  { front: 'saloon', x: 0.26, z: -1.8, h: 0.172, turn: 0, wall: ROSE, awning: 'awning_red', skirt: 'skirt_red', posts: 4 },
  { front: 'store', x: -0.98, z: -1.68, h: 0.15, turn: 24, wall: TEAL, awning: 'awning_teal', skirt: 'skirt_teal', posts: 3 },
  { front: 'bank', x: 1.08, z: -1.62, h: 0.158, turn: -26, wall: CREAM, awning: 'awning_gold', posts: 3 },
];
export const HOUSES_WIDE: readonly House[] = [
  { front: 'saloon', x: 0.17, z: -1.8, h: 0.265, turn: 0, wall: ROSE, awning: 'awning_red', skirt: 'skirt_red', posts: 4 },
  { front: 'store', x: -0.5, z: -1.76, h: 0.23, turn: 8, wall: TEAL, awning: 'awning_teal', skirt: 'skirt_teal', posts: 3 },
  { front: 'bank', x: 0.56, z: -1.76, h: 0.245, turn: -8, wall: CREAM, awning: 'awning_gold', posts: 3 },
  { front: 'livery', x: -0.95, z: -1.6, h: 0.25, turn: 24, wall: BARN, awning: null, posts: 0 },
  { front: 'hotel', x: 0.92, z: -1.6, h: 0.27, turn: -24, wall: PLUM, awning: 'awning_red', skirt: 'skirt_red', posts: 2 },
];

/** A house's build, in shares of its own height: how deep it goes back, its side walls (the false front stands above them), its deck and its awning. */
export const BUILD = {
  deep: 0.7,
  side: 0.72,
  eave: 0.05,
  deck: { up: 0.055, out: 0.3 },
  awning: { from: 0.53, to: 0.44, out: 0.27 },
  skirt: 0.045,
  post: 0.045,
  /** The dark an awning throws on the wall under it, and a house on the street. */
  shade: 0.3,
  haze: 0.1,
} as const;

/** The dusty street: one tile of packed sand with two faint wheel ruts, and how far the desert runs. */
export const STREET = { tile: 640, tilePx: 512, far: -4.2 } as const;

/** The saloon's swing doors, shares of its painted front: the doorway's left, right, top and foot. */
export const DOORWAY = { left: 0.42, right: 0.58, top: 0.62, foot: 0.985 } as const;

/** What moves by itself: the swing doors and a tumbleweed that crosses the far street. */
export const LIFE = {
  doors: { everyS: [4, 9], forS: 2.6, swing: 1.05, hz: 1.15 },
  weed: { everyS: [5, 11], forS: 7.5, z: { tall: -1.42, wide: -1.42 }, size: { tall: 0.03, wide: 0.055 }, hop: 0.55, wakeNear: 130 },
} as const;
