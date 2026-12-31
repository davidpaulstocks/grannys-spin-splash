/**
 * Every number of the Jungle's stage (docs/WORLD_JUNGLE_2026-12-30.md): the sheet of painted things, where each stands, the stepped temple,
 * the stone causeway that leads to it, the cliff with its waterfall, and what moves by itself. Placed as the Garden's flats are: `x` in
 * half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is negative), `h` a seen height as a share of
 * the view's height. The middle stays pale and misty and the dark leaves keep to the edges, so a body always reads. The air is in
 * `jungleAir.data.ts`.
 */

import type { SetProp } from '../propSet';

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  wood_far: [4, 4, 512, 200],
  wood_mid: [4, 212, 512, 240],
  fronds: [524, 4, 440, 230],
  tree: [972, 4, 270, 640],
  palm: [1250, 4, 282, 470],
  vine_a: [524, 242, 70, 330],
  vine_b: [602, 242, 70, 330],
  garland: [680, 242, 284, 110],
  leaves: [680, 360, 284, 220],
  banana: [1250, 482, 282, 250],
  fern: [4, 460, 250, 150],
  blooms: [262, 460, 250, 170],
  paradise: [524, 580, 150, 220],
  statue: [680, 588, 190, 240],
  pillar: [878, 652, 110, 270],
  rocks: [996, 652, 230, 150],
  shroom: [996, 810, 130, 100],
  course: [4, 640, 512, 110],
  ledge: [4, 758, 250, 60],
  stair: [262, 758, 130, 200],
  shrine: [400, 806, 220, 200],
  flag: [4, 826, 250, 120],
  cliff: [1250, 740, 282, 280],
  pool: [628, 836, 242, 180],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type JungleProp = keyof typeof BOXES;

type Placed = SetProp & { readonly prop: JungleProp };
interface Pair<T> { readonly tall: T; readonly wide: T }

/** The woods behind, as strips from side to side: the farther the paler. `air` is how much of the haze's colour lies over them. */
export const WOODS = [
  { prop: 'wood_far', z: -3.6, h: { tall: 0.15, wide: 0.27 }, air: 0.46 },
  { prop: 'wood_mid', z: -2.6, h: { tall: 0.15, wide: 0.26 }, air: 0.26 },
] as const;

/** What stands behind the temple's line (drawn before it), then beside it, then about the clearing (`extra`: left out on a slow device). */
export const BACK: Pair<readonly Placed[]> = {
  tall: [
    { prop: 'palm', x: -0.7, z: -2.15, h: 0.185, sway: 0.5, lit: 0.96 },
    { prop: 'palm', x: 0.5, z: -2.3, h: 0.15, flip: true, sway: 0.5, lit: 0.98 },
    { prop: 'banana', x: 0.2, z: -2.1, h: 0.07, sway: 0.3, extra: true },
    { prop: 'leaves', x: -0.95, z: -2.0, h: 0.07, sway: 0.2 },
  ],
  wide: [
    { prop: 'palm', x: -0.42, z: -2.2, h: 0.34, sway: 0.5, lit: 0.96 },
    { prop: 'palm', x: 0.3, z: -2.3, h: 0.3, flip: true, sway: 0.5, lit: 0.98 },
    { prop: 'palm', x: 0.96, z: -2.2, h: 0.36, sway: 0.5, extra: true },
    { prop: 'banana', x: -0.62, z: -2.1, h: 0.15, sway: 0.3 },
    { prop: 'leaves', x: 0.34, z: -2.05, h: 0.12, sway: 0.2, extra: true },
  ],
};
export const THINGS: Pair<readonly Placed[]> = {
  tall: [
    { prop: 'pillar', x: -0.72, z: -1.46, h: 0.075 },
    { prop: 'fern', x: -0.58, z: -1.38, h: 0.03, sway: 0.2 },
    { prop: 'blooms', x: 0.38, z: -1.42, h: 0.034, sway: 0.15 },
    { prop: 'tree', x: -0.9, z: -1.24, h: 0.33 },
    { prop: 'vine_a', x: -0.68, z: -1.2, h: 0.12, lift: 1.66, sway: 1.1 },
    { prop: 'vine_b', x: 0.93, z: -1.2, h: 0.13, lift: 1.5, sway: 1.2, extra: true },
    { prop: 'leaves', x: -0.8, z: -1.14, h: 0.052, sway: 0.25 },
    { prop: 'shroom', x: -0.6, z: -1.1, h: 0.022, extra: true },
    { prop: 'statue', x: 0.84, z: -1.0, h: 0.08 },
    { prop: 'paradise', x: 0.99, z: -0.92, h: 0.066, sway: 0.3 },
    { prop: 'blooms', x: -0.96, z: -0.84, h: 0.05, sway: 0.2 },
    { prop: 'fern', x: 1.0, z: -0.62, h: 0.05, sway: 0.4 },
    { prop: 'banana', x: -1.02, z: -0.52, h: 0.1, sway: 0.5 },
    { prop: 'rocks', x: 0.98, z: -0.36, h: 0.045, extra: true },
    { prop: 'paradise', x: -0.96, z: -0.16, h: 0.1, flip: true, sway: 0.5, extra: true },
    { prop: 'leaves', x: 1.0, z: -0.04, h: 0.1, flip: true, sway: 0.4 },
    { prop: 'leaves', x: -1.02, z: 0.2, h: 0.12, sway: 0.4, lit: 0.86 },
  ],
  wide: [
    { prop: 'pillar', x: -0.4, z: -1.42, h: 0.16 },
    { prop: 'pillar', x: 0.3, z: -1.44, h: 0.13, flip: true },
    { prop: 'fern', x: -0.33, z: -1.36, h: 0.055, sway: 0.2 },
    { prop: 'blooms', x: 0.38, z: -1.36, h: 0.065, sway: 0.15 },
    { prop: 'tree', x: -0.76, z: -1.3, h: 0.66 },
    { prop: 'tree', x: 1.02, z: -1.2, h: 0.7, flip: true, lit: 0.94 },
    { prop: 'vine_a', x: -0.6, z: -1.26, h: 0.24, lift: 1.3, sway: 1.1 },
    { prop: 'vine_b', x: 0.84, z: -1.18, h: 0.22, lift: 1.5, sway: 1.2 },
    { prop: 'leaves', x: -0.66, z: -1.18, h: 0.12, sway: 0.25 },
    { prop: 'statue', x: 0.76, z: -1.0, h: 0.16 },
    { prop: 'paradise', x: 0.88, z: -0.9, h: 0.13, sway: 0.3 },
    { prop: 'shroom', x: -0.74, z: -0.86, h: 0.06, extra: true },
    { prop: 'banana', x: -0.95, z: -0.6, h: 0.2, sway: 0.5 },
    { prop: 'rocks', x: 0.97, z: -0.62, h: 0.09 },
    { prop: 'fern', x: 0.94, z: -0.4, h: 0.12, sway: 0.4 },
    { prop: 'paradise', x: -0.98, z: -0.16, h: 0.2, flip: true, sway: 0.5, extra: true },
    { prop: 'leaves', x: 1.02, z: 0, h: 0.18, flip: true, sway: 0.4 },
  ],
};
/** The canopy that hangs into the top of the view (hung by its top edge, seen `y` up from the middle in shares of the half height). */
export interface Hung {
  readonly prop: JungleProp;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly h: number;
  readonly sway: number;
  readonly flip?: boolean;
  readonly lit: number;
}
export const HUNG: Pair<readonly Hung[]> = {
  tall: [
    { prop: 'garland', x: 0.1, y: 0.84, z: -1.5, h: 0.05, sway: 0.5, lit: 0.95 },
    { prop: 'vine_b', x: 0.32, y: 1.02, z: -1.3, h: 0.14, sway: 1.2, lit: 0.95 },
    { prop: 'fronds', x: -0.72, y: 1.02, z: -1.1, h: 0.12, sway: 0.7, lit: 0.9 },
    { prop: 'fronds', x: 0.86, y: 1.04, z: -1.0, h: 0.13, sway: 0.7, flip: true, lit: 0.86 },
  ],
  wide: [
    { prop: 'garland', x: -0.3, y: 1.02, z: -1.5, h: 0.12, sway: 0.5, lit: 0.95 },
    { prop: 'garland', x: 0.24, y: 1.03, z: -1.45, h: 0.11, sway: 0.5, flip: true, lit: 0.95 },
    { prop: 'vine_b', x: 0.06, y: 1.04, z: -1.3, h: 0.24, sway: 1.2, lit: 0.95 },
    { prop: 'fronds', x: -0.78, y: 1.04, z: -1.1, h: 0.28, sway: 0.7, lit: 0.9 },
    { prop: 'fronds', x: 0.78, y: 1.06, z: -1.0, h: 0.3, sway: 0.7, flip: true, lit: 0.86 },
  ],
};

/** The temple: where its lowest step stands and its seen height; then its build in shares of that height, the lowest step first (half its width, how far its front stands behind the lowest one's, its top). */
export const TEMPLE = {
  at: { tall: { x: -0.1, z: -1.72, h: 0.18 }, wide: { x: -0.04, z: -1.72, h: 0.235 } },
  tiers: [
    { half: 0.72, back: 0, top: 0.2 },
    { half: 0.57, back: 0.14, top: 0.4 },
    { half: 0.42, back: 0.28, top: 0.6 },
  ],
  shrine: { half: 0.24, back: 0.4, top: 1 },
  stair: { half: 0.15, out: 0.24, rail: 0.035 },
  haze: 0.12,
} as const;

/** The causeway of old slabs from the temple's foot to the eye: its half width (a share of the view's half width on the play plane) and how many rows of slabs lie to one eye's distance. */
export const CAUSEWAY = { half: { tall: 0.42, wide: 0.19 }, rows: 6, near: 0.6, haze: 1 } as const;

/** The cliff: its foot, its seen height and its width (a share of its height), its two rocks, and the strip the water falls down (shares of the cliff's box). */
export const CLIFF = {
  at: { tall: { x: 0.74, z: -1.55, h: 0.17 }, wide: { x: 0.56, z: -1.6, h: 0.265 } },
  half: 0.52,
  fall: { left: -0.17, right: 0.17, top: 0.93, out: 0.05 },
  pool: { half: 0.62, deep: 0.24, out: 0.17 },
} as const;

/** The clearing's floor: one tile of moss and short grass, and how far it runs. */
export const MOSS = { tile: 520, tilePx: 512, far: -4.2 } as const;

/** What moves by itself: the falling water, the splash at its foot, the fireflies, the butterflies, and somebody who watches from the leaves. */
export const LIFE = {
  fall: { speed: 0.62, repeat: 1.5 },
  foam: { puffs: 5, hz: 1.4 },
  flies: { full: 7, low: 3, size: { tall: 0.017, wide: 0.03 }, pulseHz: 0.55 },
  butterflies: { full: 3, low: 1, size: { tall: 0.03, wide: 0.056 }, flapHz: 7 },
  eyes: {
    at: { tall: { x: -0.8, y: 0.035, z: -1.1 }, wide: { x: -0.66, y: 0.07, z: -1.16 } },
    size: { tall: 0.013, wide: 0.026 },
    everyS: [2.6, 6],
    openS: [1.6, 3.4],
    hideS: 5,
  },
} as const;
