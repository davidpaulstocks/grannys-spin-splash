/**
 * Every number of the Space Station's stage (docs/WORLD_SPACE_2026-12-30.md): a moon base at Earthrise. The sheet of painted things and where each stands, the
 * ground and the landing strip on it, the sky's stars, planets, rocks and shooting stars (the air is in `spaceAir.data.ts`).
 * Placed as the Garden's flats are: `x` in half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is
 * negative), `h` a seen height as a share of the view's height.
 */

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  earth: [4, 4, 380, 380],
  planet: [390, 4, 330, 220],
  hills: [390, 230, 700, 150],
  rocket: [1100, 4, 190, 440],
  gantry: [1296, 4, 120, 440],
  mast: [1422, 4, 90, 260],
  dome: [4, 390, 320, 190],
  dish: [330, 390, 190, 170],
  legs: [330, 566, 150, 110],
  console: [526, 390, 240, 200],
  screen_a: [772, 390, 120, 70],
  screen_b: [772, 466, 120, 70],
  crate: [898, 390, 130, 120],
  flag: [1036, 450, 110, 160],
  rover: [1152, 450, 190, 120],
  crystal: [1348, 450, 160, 150],
  asteroid_a: [4, 590, 150, 120],
  asteroid_b: [160, 590, 120, 110],
  station: [486, 600, 180, 180],
  rock: [672, 600, 150, 90],
  lamp: [830, 540, 50, 110],
  plate: [4, 720, 256, 256],
  crater: [270, 720, 200, 200],
  streak: [672, 700, 260, 40],
  star: [940, 620, 60, 60],
  glow: [1010, 620, 128, 128],
  beam: [940, 690, 40, 200],
  pebbles: [476, 790, 180, 90],
  prints: [672, 750, 120, 180],
  ridge: [990, 760, 520, 130],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type SpaceProp = keyof typeof BOXES;

export interface Placed {
  readonly prop: SpaceProp;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  /** Lies on the ground. */
  readonly flat?: boolean;
  /** Left out on a slow device. */
  readonly extra?: boolean;
}

/** What stands or lies about on the moon, farthest first, for an upright view and a sideways one. The strip up the middle stays clear. */
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'crater', x: -0.62, z: -1.2, h: 0.1, flat: true },
  { prop: 'crater', x: 0.7, z: -0.72, h: 0.15, flat: true },
  { prop: 'crater', x: -0.8, z: -0.12, h: 0.19, flat: true },
  { prop: 'pebbles', x: 0.62, z: -0.16, h: 0.05, flat: true, extra: true },
  { prop: 'prints', x: -0.54, z: -0.44, h: 0.07, flat: true, extra: true },
  { prop: 'mast', x: -0.66, z: -1.86, h: 0.085 },
  { prop: 'dome', x: -0.78, z: -1.62, h: 0.062 },
  { prop: 'dome', x: 0.3, z: -1.9, h: 0.032, extra: true },
  { prop: 'gantry', x: 0.5, z: -1.62, h: 0.165 },
  { prop: 'rocket', x: 0.7, z: -1.58, h: 0.175 },
  { prop: 'crystal', x: 0.98, z: -1.06, h: 0.06 },
  { prop: 'flag', x: -0.44, z: -1.24, h: 0.062 },
  { prop: 'rock', x: 0.42, z: -1.2, h: 0.022, extra: true },
  { prop: 'crate', x: -0.98, z: -0.62, h: 0.055, extra: true },
  { prop: 'crystal', x: -0.96, z: -0.02, h: 0.075, flip: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'crater', x: -0.44, z: -1.1, h: 0.18, flat: true },
  { prop: 'crater', x: 0.56, z: -0.6, h: 0.28, flat: true },
  { prop: 'crater', x: -0.72, z: -0.1, h: 0.34, flat: true },
  { prop: 'pebbles', x: 0.4, z: -0.12, h: 0.08, flat: true, extra: true },
  { prop: 'prints', x: -0.34, z: -0.4, h: 0.12, flat: true, extra: true },
  { prop: 'mast', x: -0.36, z: -1.84, h: 0.16 },
  { prop: 'dome', x: -0.66, z: -1.6, h: 0.15 },
  { prop: 'dome', x: 0.62, z: -1.9, h: 0.075, extra: true },
  { prop: 'gantry', x: 0.27, z: -1.62, h: 0.24 },
  { prop: 'rocket', x: 0.37, z: -1.58, h: 0.28 },
  { prop: 'crystal', x: 0.9, z: -1.0, h: 0.13 },
  { prop: 'flag', x: -0.3, z: -1.24, h: 0.13 },
  { prop: 'rock', x: 0.3, z: -1.2, h: 0.045, extra: true },
  { prop: 'crate', x: -0.92, z: -0.5, h: 0.12, extra: true },
  { prop: 'crystal', x: 0.96, z: -0.06, h: 0.15, flip: true },
];

/** The ground: one tile's size on the floor, its picture's side, how far back it runs. */
export const GROUND = { tile: 460, tilePx: 512, far: -2.6 } as const;

/** The strip of deck plates from the far hills to the eye: half its width (half-widths of the view), how far it runs, how many plates; its lamps, a pair every other plate, lit in a run toward the hills. */
export const STRIP = {
  half: { tall: 0.4, wide: 0.24 },
  far: -2.0,
  near: 0.62,
  plates: 10,
  lamp: { h: { tall: 0.021, wide: 0.036 }, out: 1.1, runS: 2.2 },
} as const;

/** The far line of the moon: hills all the way across, layer on layer. */
export const HILLS = [
  { prop: 'hills', z: -2.5, h: { tall: 0.05, wide: 0.1 }, at: 0.3, rgb: [0.62, 0.6, 0.98] },
  { prop: 'ridge', z: -2.3, h: { tall: 0.03, wide: 0.055 }, at: 0.7, rgb: [0.84, 0.8, 1] },
] as const satisfies readonly { prop: SpaceProp; z: number; h: { tall: number; wide: number }; at: number; rgb: readonly number[] }[];

/** What hangs in the sky: the Earth coming up over the hills (its middle `y` heights over the ground as seen), the ringed planet. */
export const SKY = {
  z: -2.55,
  earth: { x: { tall: -0.16, wide: -0.14 }, y: { tall: 0.056, wide: 0.075 }, h: { tall: 0.2, wide: 0.36 } },
  planet: { x: { tall: 0.24, wide: 0.62 }, y: { tall: 0.128, wide: 0.155 }, h: { tall: 0.044, wide: 0.1 } },
  station: { h: { tall: 0.036, wide: 0.075 }, y: { tall: 0.118, wide: 0.14 }, crossS: 60, restS: 12, turnS: 24 },
} as const;

/** The stars that twinkle over the painted ones, and the shooting stars: how many, how high the field is (heights over the ground, as seen). */
export const STARS = {
  n: 46,
  low: 18,
  from: { tall: 0.05, wide: 0.1 },
  to: { tall: 0.28, wide: 0.34 },
  h: { tall: 0.011, wide: 0.02 },
  shoot: { everyS: 4.6, forS: 0.9, h: { tall: 0.012, wide: 0.022 }, run: 1.1 },
} as const;

/** The rocks adrift over the base, farthest first: `lapS` seconds for a slow bob, `spinS` for a turn. */
export interface Drifter {
  readonly prop: 'asteroid_a' | 'asteroid_b';
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly h: number;
  readonly lapS: number;
  readonly spinS: number;
  readonly extra?: boolean;
}
export const DRIFTERS: { readonly tall: readonly Drifter[]; readonly wide: readonly Drifter[] } = {
  tall: [
    { prop: 'asteroid_b', x: -0.62, y: 0.122, z: -2.1, h: 0.018, lapS: 9, spinS: 40 },
    { prop: 'asteroid_a', x: -0.9, y: 0.09, z: -1.8, h: 0.032, lapS: 11, spinS: -52 },
    { prop: 'asteroid_a', x: 0.98, y: 0.115, z: -1.3, h: 0.05, lapS: 13, spinS: 60 },
    { prop: 'asteroid_b', x: -1.02, y: 0.17, z: -1.0, h: 0.055, lapS: 10, spinS: 48, extra: true },
  ],
  wide: [
    { prop: 'asteroid_b', x: -0.44, y: 0.15, z: -2.1, h: 0.035, lapS: 9, spinS: 40 },
    { prop: 'asteroid_a', x: 0.8, y: 0.12, z: -1.8, h: 0.06, lapS: 11, spinS: -52 },
    { prop: 'asteroid_a', x: 0.96, y: 0.22, z: -1.3, h: 0.1, lapS: 13, spinS: 60 },
    { prop: 'asteroid_b', x: -0.97, y: 0.3, z: -1.0, h: 0.11, lapS: 10, spinS: 48, extra: true },
  ],
};

/** What works by itself: the great dish that sweeps the sky, the two desks of lit screens, the rover on its round. */
export const WORKS = {
  dish: { x: { tall: -0.9, wide: -0.84 }, z: { tall: -1.06, wide: -1.0 }, h: { tall: 0.075, wide: 0.16 }, sweepS: 14, swing: 0.32 },
  desks: {
    tall: [{ x: 0.92, z: -0.4, h: 0.085, flip: true }],
    wide: [
      { x: -0.66, z: -0.52, h: 0.17, flip: false },
      { x: 0.78, z: -0.34, h: 0.19, flip: true },
    ],
  },
  blinkS: 1.7,
  rover: { z: -1.72, h: { tall: 0.028, wide: 0.055 }, crossS: 26, restS: 9, hop: 0.12 },
  /** Steam under the rocket while she waits. */
  steam: { n: 6, lifeS: 2.6 },
} as const;
