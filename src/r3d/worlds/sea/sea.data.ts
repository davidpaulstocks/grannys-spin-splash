/**
 * Every number of the stage Under the Sea (docs/WORLD_SEA_2026-12-30.md): the sheet of painted things and where each stands, the floor and the net of
 * light on it, the wreck, the reef's rocks and what grows on them, the kelp, the fish, the bubbles (the air is in `seaAir.data.ts`).
 * Placed as the Garden's flats are: `x` in half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is
 * negative), `h` a seen height as a share of the view's height.
 */

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  hull: [4, 4, 420, 150],
  hull_in: [4, 160, 420, 80],
  deck: [4, 246, 420, 80],
  rail: [4, 332, 420, 40],
  sail: [620, 4, 200, 220],
  mast: [586, 4, 30, 300],
  stern: [430, 4, 150, 180],
  hole: [430, 190, 150, 130],
  kelp: [826, 4, 110, 400],
  weed: [942, 4, 110, 400],
  coral_branch: [1058, 4, 230, 230],
  coral_fan: [1294, 4, 238, 230],
  coral_tube: [1058, 240, 200, 200],
  coral_blue: [1264, 240, 180, 170],
  coral_brain: [1264, 416, 180, 120],
  anemone: [1058, 446, 200, 150],
  rock: [430, 330, 200, 150],
  crust: [636, 230, 180, 110],
  chest: [636, 346, 184, 150],
  amphora: [4, 378, 100, 130],
  anchor: [110, 378, 140, 170],
  helmet: [256, 378, 150, 150],
  grass: [826, 410, 226, 150],
  shells: [4, 556, 140, 70],
  star: [150, 556, 90, 80],
  fish_a: [250, 556, 110, 70],
  fish_b: [366, 556, 110, 70],
  whale: [482, 500, 330, 134],
  net: [4, 640, 256, 256],
  ridge: [270, 640, 800, 180],
  bubble: [1080, 640, 90, 90],
  glow: [1180, 640, 128, 128],
  dune: [270, 830, 420, 80],
  coins: [700, 830, 150, 60],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type SeaProp = keyof typeof BOXES;

export interface Placed {
  readonly prop: SeaProp;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  /** Lies on the sand. */
  readonly flat?: boolean;
  /** Leans with the swell, a share of a full lean. */
  readonly sway?: number;
  /** Left out on a slow device. */
  readonly extra?: boolean;
}

/** What stands or lies about on the sea bed, for an upright view and a sideways one. */
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'anchor', x: -0.36, z: -1.5, h: 0.06 },
  { prop: 'coral_fan', x: -0.62, z: -1.4, h: 0.075, sway: 0.6 },
  { prop: 'chest', x: 0.56, z: -0.98, h: 0.06 },
  { prop: 'coins', x: 0.36, z: -0.92, h: 0.02, flat: true },
  { prop: 'coral_brain', x: 0.86, z: -0.62, h: 0.05 },
  { prop: 'anemone', x: -0.84, z: -0.5, h: 0.055, sway: 1 },
  { prop: 'amphora', x: -0.56, z: -1.0, h: 0.05 },
  { prop: 'helmet', x: 0.12, z: -1.62, h: 0.04, extra: true },
  { prop: 'grass', x: -0.18, z: -1.72, h: 0.034, sway: 1, extra: true },
  { prop: 'grass', x: 0.92, z: -0.14, h: 0.055, sway: 1, extra: true },
  { prop: 'star', x: -0.4, z: -0.34, h: 0.04, flat: true },
  { prop: 'shells', x: 0.6, z: -0.16, h: 0.032, flat: true, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'anchor', x: -0.34, z: -1.4, h: 0.12 },
  { prop: 'coral_fan', x: -0.56, z: -1.42, h: 0.15, sway: 0.6 },
  { prop: 'chest', x: 0.62, z: -0.8, h: 0.12 },
  { prop: 'coins', x: 0.5, z: -0.74, h: 0.036, flat: true },
  { prop: 'coral_brain', x: 0.86, z: -0.5, h: 0.1 },
  { prop: 'anemone', x: -0.8, z: -0.46, h: 0.11, sway: 1 },
  { prop: 'amphora', x: -0.62, z: -0.9, h: 0.1 },
  { prop: 'helmet', x: -0.1, z: -1.6, h: 0.08, extra: true },
  { prop: 'grass', x: -0.2, z: -1.7, h: 0.07, sway: 1, extra: true },
  { prop: 'grass', x: 0.95, z: -0.1, h: 0.1, sway: 1, extra: true },
  { prop: 'star', x: -0.46, z: -0.3, h: 0.07, flat: true },
  { prop: 'shells', x: 0.46, z: -0.14, h: 0.055, flat: true, extra: true },
];

/** The sand: one tile's size on the floor, its picture's side, how far back it runs. */
export const SAND = { tile: 420, tilePx: 256, far: -2.6 } as const;

/** The water between the eye and a thing: its colour, how much of it there is at most, and how far behind the play plane that is. */
export const WATER = { rgb: [0.1, 0.44, 0.76], share: 0.72, full: 2.3 } as const;

/** The net of light the surface throws on the floor: two layers of tiles whose corners wander (`size` a share of the eye's distance), fading out toward `far`. */
export const NET = {
  far: -1.9,
  near: 0.34,
  layers: [
    { size: 0.42, a: 1, wander: 0.09, speed: 0.55, slide: 0.012 },
    { size: 0.3, a: 0.7, wander: 0.08, speed: -0.42, slide: -0.016 },
  ],
} as const;

/** The far reef standing in the blue, and the great shape that goes by behind it once in a while (seconds to cross, seconds between). */
export const FAR = {
  ridge: [
    { z: -2.55, h: { tall: 0.1, wide: 0.19 }, a: 0.55, at: 0.2, rgb: [0.3, 0.62, 0.92] },
    { z: -2.25, h: { tall: 0.075, wide: 0.14 }, a: 0.8, at: 0.65, rgb: [0.42, 0.72, 0.94] },
  ],
  whale: { z: -2.4, h: { tall: 0.085, wide: 0.16 }, y: { tall: 0.3, wide: 0.42 }, crossS: 46, restS: 20, a: 0.42 },
} as const;

/** The wreck: its middle, half its length as a share of the view's width as seen, its height and beam as shares of that half length; `yaw`, `list` and `trim` in radians. */
export const WRECK = {
  tall: { x: 0.3, z: -1.86, half: 0.4 },
  wide: { x: 0.2, z: -1.9, half: 0.19 },
  high: 0.4,
  beam: 0.34,
  yaw: 0.42,
  list: 0.3,
  trim: 0.1,
  sunk: 0.09,
  cells: 12,
  rows: 3,
  /** The after castle: where it begins along the ship (-1 the stern) and how much higher it stands. */
  castle: -0.46,
  castleUp: 0.42,
} as const;

export interface Growth {
  readonly prop: SeaProp;
  /** Where on its rock: across (-1 to 1 of its radius), up (a share of its height), and its height as a share of the rock's. */
  readonly u: number;
  readonly v: number;
  readonly h: number;
  readonly flip?: boolean;
}
export interface Rock {
  readonly x: number;
  readonly z: number;
  readonly h: number;
  /** Its foot's radius, a share of its height, and how it is cut: radii from the foot to the top. */
  readonly r: number;
  readonly cut: readonly number[];
  readonly grows: readonly Growth[];
}
const STACK = [1, 0.92, 0.76, 0.68, 0.5, 0.3] as const;
const LOW = [1, 0.94, 0.72, 0.36] as const;
const LEFT: readonly Growth[] = [
  { prop: 'coral_blue', u: 0.5, v: 0.4, h: 0.22 },
  { prop: 'coral_branch', u: -0.05, v: 0.94, h: 0.4 },
  { prop: 'coral_tube', u: 0.1, v: 0.14, h: 0.28 },
  { prop: 'anemone', u: 0.42, v: 0.64, h: 0.13 },
  { prop: 'grass', u: 0.78, v: 0.04, h: 0.17 },
];
const RIGHT: readonly Growth[] = [
  { prop: 'coral_tube', u: -0.42, v: 0.62, h: 0.24, flip: true },
  { prop: 'coral_fan', u: 0.05, v: 0.92, h: 0.36, flip: true },
  { prop: 'coral_blue', u: -0.62, v: 0.3, h: 0.2 },
  { prop: 'coral_branch', u: -0.1, v: 0.1, h: 0.3, flip: true },
  { prop: 'anemone', u: -0.8, v: 0.02, h: 0.14 },
];
const TUFT: readonly Growth[] = [
  { prop: 'coral_branch', u: -0.2, v: 0.8, h: 0.9 },
  { prop: 'coral_blue', u: 0.55, v: 0.5, h: 0.6 },
];

/** The rocks of the reef: two tall stacks that frame the water, low ones between. */
export const ROCKS: { readonly tall: readonly Rock[]; readonly wide: readonly Rock[] } = {
  tall: [
    { x: -0.98, z: -1.7, h: 0.11, r: 1.1, cut: LOW, grows: TUFT },
    { x: -1.02, z: -1.02, h: 0.29, r: 0.3, cut: STACK, grows: LEFT },
    { x: 1.04, z: -0.86, h: 0.25, r: 0.34, cut: STACK, grows: RIGHT },
  ],
  wide: [
    { x: -0.72, z: -1.72, h: 0.17, r: 1.2, cut: LOW, grows: TUFT },
    { x: 0.98, z: -1.55, h: 0.2, r: 1.1, cut: LOW, grows: TUFT },
    { x: -0.96, z: -0.94, h: 0.6, r: 0.36, cut: STACK, grows: LEFT },
    { x: 0.98, z: -0.8, h: 0.52, r: 0.36, cut: STACK, grows: RIGHT },
  ],
};

export interface Stalk {
  readonly prop: 'kelp' | 'weed';
  readonly x: number;
  readonly z: number;
  readonly h: number;
}
/** The kelp: foot and seen height. It bends in the swell, more the higher up. */
export const KELP: { readonly tall: readonly Stalk[]; readonly wide: readonly Stalk[]; readonly parts: number; readonly wide_: number } = {
  tall: [
    { prop: 'kelp', x: -0.78, z: -1.78, h: 0.2 },
    { prop: 'weed', x: -0.66, z: -1.84, h: 0.16 },
    { prop: 'kelp', x: 0.96, z: -1.6, h: 0.22 },
    { prop: 'weed', x: 0.84, z: -1.5, h: 0.16 },
    { prop: 'kelp', x: -0.7, z: -1.16, h: 0.2 },
    { prop: 'weed', x: 0.8, z: -0.94, h: 0.19 },
    { prop: 'kelp', x: -0.97, z: -0.62, h: 0.27 },
    { prop: 'weed', x: 0.99, z: -0.5, h: 0.22 },
  ],
  wide: [
    { prop: 'kelp', x: -0.86, z: -1.74, h: 0.42 },
    { prop: 'weed', x: -0.5, z: -1.8, h: 0.26 },
    { prop: 'kelp', x: 0.86, z: -1.64, h: 0.42 },
    { prop: 'weed', x: 0.74, z: -1.5, h: 0.3 },
    { prop: 'kelp', x: -0.72, z: -1.06, h: 0.42 },
    { prop: 'weed', x: 0.8, z: -0.86, h: 0.36 },
    { prop: 'kelp', x: -0.98, z: -0.56, h: 0.56 },
    { prop: 'weed', x: 0.99, z: -0.46, h: 0.44 },
  ],
  parts: 6,
  wide_: 0.115,
};

/** The schools: how many fish, how deep, how high they swim (a share of the view over the floor), seconds a lap, one fish's seen height. Far, small and blue: never taken for a target. */
export const SCHOOLS = [
  { prop: 'fish_a', n: 11, low: 6, z: -1.7, y: { tall: 0.24, wide: 0.4 }, lapS: 34, h: { tall: 0.0125, wide: 0.024 }, at: 0.1, reach: 1.25 },
  { prop: 'fish_b', n: 9, low: 4, z: -2.1, y: { tall: 0.36, wide: 0.56 }, lapS: -46, h: { tall: 0.0115, wide: 0.022 }, at: 0.6, reach: 1.4 },
] as const;

/** Strings of bubbles: where each rises from (over the floor, a share of the view), how high it goes, seconds a bubble takes, how many. */
export const VENTS = {
  tall: [
    { x: 0.53, z: -0.97, y: 0.045, up: 0.4, lifeS: 6.5, n: 6 },
    { x: -0.9, z: -0.98, y: 0.12, up: 0.42, lifeS: 7.5, n: 6 },
    { x: 0.2, z: -1.8, y: 0.05, up: 0.42, lifeS: 9, n: 6 },
  ],
  wide: [
    { x: 0.6, z: -0.79, y: 0.09, up: 0.6, lifeS: 6.5, n: 6 },
    { x: -0.86, z: -0.9, y: 0.26, up: 0.5, lifeS: 7.5, n: 6 },
    { x: 0.14, z: -1.74, y: 0.1, up: 0.62, lifeS: 9, n: 6 },
  ],
  h: { tall: 0.011, wide: 0.02 },
} as const;
