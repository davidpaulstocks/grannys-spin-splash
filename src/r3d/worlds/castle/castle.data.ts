/**
 * Every number of the Castle's stage (docs/WORLD_CASTLE_2026-12-30.md): the sheet of painted things, the hall's walls, bays, columns, arches and dais, the
 * carpet, and what stands along the walls. The hall is built in real lengths: `X` in half-widths of the view on the play plane, `UP` in heights of the
 * view, depth as a share of the eye's distance (behind the play plane is negative). What merely stands is placed as the Garden's flats are.
 */

import type { SetProp } from '../propSet';

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  bay_window: [4, 4, 300, 440],
  bay_banner: [308, 4, 300, 440],
  bay_gate: [612, 4, 300, 440],
  back: [916, 4, 500, 440],
  column: [1424, 4, 104, 440],
  throne: [4, 452, 230, 330],
  armour: [240, 452, 150, 330],
  stand: [396, 452, 100, 330],
  lances: [502, 452, 160, 330],
  table: [668, 452, 380, 220],
  banner: [1054, 452, 130, 270],
  pool: [1190, 452, 240, 170],
  barrel: [1190, 630, 130, 150],
  chandelier: [1326, 630, 204, 150],
  carpet: [4, 790, 256, 200],
  bunting: [268, 790, 420, 90],
  step: [268, 890, 420, 60],
  roof: [696, 790, 300, 200],
  crest: [1002, 790, 150, 170],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type CastleProp = keyof typeof BOXES;

/** The hall. */
export const HALL = {
  /** The far wall, and how far the side walls come toward the eye. */
  back: -2.3,
  near: 0.2,
  /** Half its width and the height its walls rise to, before the roof. */
  x: { tall: 1.86, wide: 1.2 },
  up: { tall: 0.56, wide: 0.82 },
  /** The roof's ridge over the walls, a share of the wall's height. */
  ridge: 0.34,
  /** Bays along each side wall, farthest first. */
  left: ['bay_window', 'bay_window', 'bay_window', 'bay_window'],
  right: ['bay_banner', 'bay_gate', 'bay_banner', 'bay_window'],
  /** How far out from the wall a column stands, and its width (shares of a bay's length), and how many pairs there are: a phone has no room for the nearest. */
  column: {
    out: { tall: 0.03, wide: 0.12 },
    w: { tall: 0.1, wide: 0.15 },
    pairs: { tall: 2, wide: 3 },
  },
  /** The torches on the columns: how far up the wall, how tall the flame (shares of the wall's height). */
  torch: { up: 0.56, h: { tall: 0.085, wide: 0.1 } },
  haze: 0.62,
} as const;

/** The steps under the throne: half-width, depth toward the eye and height of each, in heights of the view; and the throne on them. */
export const DAIS = {
  half: { tall: 0.17, wide: 0.27 },
  step: { tall: 0.024, wide: 0.036 },
  steps: 3,
  tread: 0.11,
  throne: { tall: 0.27, wide: 0.4 },
} as const;

/** The carpet from the dais to the eye: half its width (in half-widths of the view), its rows. */
export const CARPET = { half: { tall: 0.3, wide: 0.2 }, near: 0.6, rows: 11 } as const;

/** One tile of the flagged floor on the ground, its picture's side. */
export const FLAGS = { tile: 520, tilePx: 512 } as const;

export type Placed = SetProp & { readonly prop: CastleProp };
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'armour', x: -0.4, z: -1.96, h: 0.085 },
  { prop: 'armour', x: 0.4, z: -1.96, h: 0.085, flip: true },
  { prop: 'stand', x: -0.27, z: -1.7, h: 0.08 },
  { prop: 'stand', x: 0.27, z: -1.7, h: 0.08, flip: true },
  { prop: 'lances', x: -1.0, z: -0.3, h: 0.17 },
  { prop: 'armour', x: 0.66, z: -1.18, h: 0.135, flip: true },
  { prop: 'table', x: -0.86, z: -0.72, h: 0.09 },
  { prop: 'barrel', x: 0.92, z: -0.5, h: 0.07 },
  { prop: 'stand', x: 1.0, z: -0.2, h: 0.18, flip: true, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'armour', x: -0.28, z: -2.0, h: 0.15 },
  { prop: 'armour', x: 0.28, z: -2.0, h: 0.15, flip: true },
  { prop: 'stand', x: -0.2, z: -1.7, h: 0.13 },
  { prop: 'stand', x: 0.2, z: -1.7, h: 0.13, flip: true },
  { prop: 'lances', x: -0.46, z: -1.24, h: 0.22 },
  { prop: 'armour', x: 0.48, z: -1.2, h: 0.23, flip: true },
  { prop: 'table', x: -0.66, z: -0.78, h: 0.16 },
  { prop: 'barrel', x: 0.72, z: -0.62, h: 0.13 },
  { prop: 'stand', x: 0.86, z: -0.34, h: 0.3, flip: true, extra: true },
];

/** What hangs from the roof, farthest first: its middle at (x, y) as seen (y up from the view's middle, a share of half its height), its seen height. */
export interface Hung {
  readonly prop: CastleProp;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly h: number;
  readonly sway: number;
}
export const HUNG: { readonly tall: readonly Hung[]; readonly wide: readonly Hung[] } = {
  tall: [{ prop: 'bunting', x: -0.02, y: 0.83, z: -1.5, h: 0.05, sway: 0.3 }],
  wide: [
    { prop: 'bunting', x: 0, y: 0.94, z: -1.6, h: 0.1, sway: 0.3 },
    { prop: 'chandelier', x: 0, y: 1.0, z: -1.0, h: 0.13, sway: 0.18 },
  ],
};

/** The coloured light the windows on the left let fall on the flags: [x, z, how far it lies], as seen. */
export const POOLS = {
  tall: [
    [-0.3, -1.5, 0.05],
    [-0.36, -0.94, 0.085],
    [-0.4, -0.42, 0.13],
  ],
  wide: [
    [-0.24, -1.5, 0.085],
    [-0.32, -0.94, 0.14],
    [-0.42, -0.42, 0.22],
  ],
} as const;

/** What moves by itself: the torches' flames, the gate that somebody is always raising and dropping, and a suit of armour nobody is in. */
export const LIFE = {
  flame: { w: 0.62, hz: 9, glow: 3.4 },
  /** On each candle stand and beside each banner. */
  gate: { everyS: [6, 11] as const, upS: 1.7, holdS: 1.6, dropS: 0.28, share: 0.5 },
  armour: { everyS: [9, 16] as const, forS: 1.5, near: 120 },
  /** Two swifts in the rafters. */
  birds: { full: 3, low: 1, h: { tall: 0.018, wide: 0.034 }, flap: 11 },
} as const;
