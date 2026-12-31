/**
 * Every number of Antarctica's stage (docs/WORLD_ANTARCTICA_2026-12-30.md): the sheet of painted things, the ice shelf and the sea past its edge,
 * the icebergs, the hut and the igloo, what stands about, the aurora (the air is in `antarcticaAir.data.ts`).
 * Placed as the Garden's flats are: `x` in half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is
 * negative), `h` a seen height as a share of the view's height.
 */

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  aurora: [4, 4, 500, 250],
  ice: [4, 262, 240, 240],
  snow: [252, 262, 240, 240],
  blocks: [4, 510, 320, 200],
  arch: [332, 510, 160, 150],
  water: [4, 718, 500, 110],
  gleam: [332, 668, 160, 42],
  wall: [512, 4, 260, 180],
  plank: [512, 192, 120, 100],
  roof: [780, 4, 260, 130],
  window: [780, 142, 96, 96],
  door: [884, 142, 92, 140],
  chimney: [984, 142, 50, 90],
  flag: [1048, 4, 220, 140],
  pole: [1276, 4, 26, 300],
  mast: [1310, 4, 200, 300],
  crate: [640, 192, 130, 120],
  barrel: [512, 300, 110, 140],
  sledge: [1048, 152, 220, 150],
  signpost: [780, 290, 130, 190],
  lamp: [918, 290, 70, 200],
  drift: [996, 312, 330, 110],
  cairn: [1334, 312, 130, 120],
  bergs: [512, 500, 420, 190],
  crack: [940, 500, 320, 200],
  hole: [1268, 440, 200, 150],
  track: [512, 700, 420, 80],
  slider: [940, 710, 130, 64],
  stander: [1080, 710, 62, 92],
  spark: [1150, 710, 64, 64],
  glow: [1222, 710, 90, 90],
  puff: [1320, 600, 110, 100],
  pool: [1320, 710, 200, 120],
  rod: [1440, 600, 90, 100],
  splash: [4, 836, 200, 110],
  shine: [212, 836, 280, 110],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type IceProp = keyof typeof BOXES;

/** The shelf: one tile of ice on the floor and its picture's side; where it ends and the sea begins. */
export const SHELF = { tile: 620, tilePx: 512, edge: -1.86 } as const;

/** The sea past the edge, from the horizon in: its rows' colours, its glints. */
export const SEA = {
  far: -5,
  rows: 5,
  colours: [
    [1.0, 0.78, 0.8],
    [0.66, 0.66, 0.9],
    [0.36, 0.52, 0.86],
    [0.22, 0.42, 0.76],
    [0.16, 0.36, 0.68],
    [0.14, 0.34, 0.64],
  ],
  slide: 0.006,
} as const;

export interface Berg {
  readonly x: number;
  readonly z: number;
  readonly h: number;
  /** Its radius as a share of its height. */
  readonly r: number;
  /** Its half width from the foot to the top, a share of `r`. */
  readonly cut: readonly number[];
  readonly seed: number;
  /** How far it leans to the right at its top, a share of `r`. */
  readonly lean: number;
  /** Afloat: it rides the swell. */
  readonly afloat?: boolean;
}
const CLIFF = [1, 1.02, 0.94, 0.9, 0.7, 0.3] as const;
const SPIRE = [1, 0.92, 0.7, 0.62, 0.34, 0.1] as const;
const TABLE = [1, 0.98, 1, 0.96, 0.9, 0.74] as const;
/** The icebergs, farthest first: some afloat, some frozen into the shelf. */
export const BERGS: { readonly tall: readonly Berg[]; readonly wide: readonly Berg[] } = {
  tall: [
    { x: 0.2, z: -3.4, h: 0.036, r: 1.5, cut: TABLE, seed: 5, lean: 0, afloat: true },
    { x: -0.42, z: -2.6, h: 0.09, r: 0.62, cut: SPIRE, seed: 1.4, lean: 0.12, afloat: true },
    { x: -1.02, z: -2.0, h: 0.165, r: 0.5, cut: CLIFF, seed: 2.2, lean: -0.1 },
    { x: 1.12, z: -2.0, h: 0.13, r: 0.56, cut: SPIRE, seed: 3.7, lean: -0.16 },
  ],
  wide: [
    { x: 0.1, z: -3.4, h: 0.06, r: 1.6, cut: TABLE, seed: 5, lean: 0, afloat: true },
    { x: -0.26, z: -2.6, h: 0.17, r: 0.62, cut: SPIRE, seed: 1.4, lean: 0.12, afloat: true },
    { x: -0.84, z: -2.0, h: 0.3, r: 0.56, cut: CLIFF, seed: 2.2, lean: -0.1 },
    { x: 0.32, z: -2.4, h: 0.12, r: 0.8, cut: TABLE, seed: 6.1, lean: 0.1, afloat: true },
    { x: 1.04, z: -2.0, h: 0.26, r: 0.56, cut: SPIRE, seed: 3.7, lean: -0.16 },
  ],
};

/** The research hut: its middle, seen height to the ridge; the rest in shares of that height. */
export const HUT = {
  tall: { x: 0.8, z: -1.2, h: 0.142 },
  wide: { x: 0.66, z: -1.3, h: 0.245 },
  half: 0.56,
  deep: 0.8,
  legs: 0.1,
  eaves: 0.62,
  over: 0.1,
  flag: { x: -1.02, h: 0.98, cloth: 0.25, parts: 5, wave: 0.1 },
} as const;
/** The igloo: the dome's middle and seen height. */
export const IGLOO = {
  tall: { x: -0.74, z: -1.05, h: 0.074 },
  wide: { x: -0.6, z: -1.1, h: 0.14 },
  r: 1.16,
  /** Its porch, in shares of the dome's height: across, height, how far it comes out, and which way it is turned. */
  porch: { half: 0.42, h: 0.62, out: 0.62, turn: 0.34 },
  rows: 5,
  sides: 16,
} as const;

export interface Placed {
  readonly prop: IceProp;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  /** Lies on the ice. */
  readonly flat?: boolean;
  /** Left out on a slow device. */
  readonly extra?: boolean;
}
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'mast', x: 0.52, z: -1.72, h: 0.1, extra: true },
  { prop: 'drift', x: -0.2, z: -1.8, h: 0.012 },
  { prop: 'drift', x: 0.36, z: -1.78, h: 0.014, flip: true },
  { prop: 'cairn', x: -0.36, z: -1.6, h: 0.02, extra: true },
  { prop: 'barrel', x: 0.6, z: -0.98, h: 0.034 },
  { prop: 'barrel', x: 0.71, z: -0.94, h: 0.036 },
  { prop: 'crate', x: 0.9, z: -0.86, h: 0.044 },
  { prop: 'signpost', x: -0.5, z: -0.78, h: 0.062 },
  { prop: 'sledge', x: -0.92, z: -0.62, h: 0.05 },
  { prop: 'lamp', x: 0.93, z: -0.52, h: 0.09 },
  { prop: 'drift', x: -1.04, z: -0.4, h: 0.036, flip: true },
  { prop: 'drift', x: 1.08, z: -0.3, h: 0.04 },
  { prop: 'crack', x: 0.1, z: -1.1, h: 0.05, flat: true },
  { prop: 'track', x: -0.16, z: -1.46, h: 0.03, flat: true },
  { prop: 'hole', x: -0.36, z: -0.5, h: 0.04, flat: true },
  { prop: 'crack', x: 0.62, z: -0.16, h: 0.07, flat: true, flip: true },
  { prop: 'crack', x: -0.7, z: 0.12, h: 0.09, flat: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'mast', x: 0.44, z: -1.74, h: 0.18, extra: true },
  { prop: 'drift', x: -0.3, z: -1.8, h: 0.022 },
  { prop: 'drift', x: 0.2, z: -1.78, h: 0.024, flip: true },
  { prop: 'cairn', x: -0.3, z: -1.6, h: 0.036, extra: true },
  { prop: 'barrel', x: 0.47, z: -1.02, h: 0.062 },
  { prop: 'barrel', x: 0.53, z: -0.98, h: 0.066 },
  { prop: 'crate', x: 0.86, z: -0.84, h: 0.084 },
  { prop: 'crate', x: 0.94, z: -0.8, h: 0.08, flip: true, extra: true },
  { prop: 'signpost', x: -0.36, z: -0.86, h: 0.115 },
  { prop: 'sledge', x: -0.82, z: -0.6, h: 0.1 },
  { prop: 'lamp', x: 0.74, z: -0.5, h: 0.17 },
  { prop: 'drift', x: -1.0, z: -0.34, h: 0.06, flip: true },
  { prop: 'drift', x: 1.02, z: -0.24, h: 0.066 },
  { prop: 'crack', x: 0.12, z: -1.1, h: 0.08, flat: true },
  { prop: 'track', x: -0.1, z: -1.46, h: 0.05, flat: true },
  { prop: 'hole', x: -0.4, z: -0.5, h: 0.075, flat: true },
  { prop: 'crack', x: 0.5, z: -0.2, h: 0.11, flat: true, flip: true },
  { prop: 'crack', x: -0.62, z: 0.06, h: 0.13, flat: true },
];

/** How much of what stands on it the ice gives back, at the foot, and how fast it goes with height (shares of the view's height). */
export const MIRROR = { a: 0.36, gone: 0.17 } as const;
/** What the sky's lights lay on the ice: [x, half width, near z, colour, strength]. */
export const SHEENS = [
  [-0.36, 0.3, 0.1, [0.46, 1.0, 0.76], 0.42],
  [0.2, 0.22, -0.2, [0.62, 0.86, 1.0], 0.4],
  [0.62, 0.26, 0.2, [1.0, 0.76, 0.82], 0.34],
] as const;

/** The aurora's curtains, farthest first: height of the foot and of the curtain (shares of the view above the horizon), colour, strength, its pace. */
export const AURORA = {
  z: -2.3,
  parts: 16,
  low: 8,
  curtains: [
    { y: 0.13, h: { tall: 0.2, wide: 0.34 }, rgb: [0.62, 0.42, 1], a: 0.4, pace: 0.1, at: 2.1 },
    { y: 0.075, h: { tall: 0.17, wide: 0.3 }, rgb: [0.2, 0.86, 1], a: 0.46, pace: 0.14, at: 0.6 },
    { y: 0.1, h: { tall: 0.19, wide: 0.34 }, rgb: [0.36, 1, 0.62], a: 0.72, pace: 0.12, at: 4 },
  ],
} as const;

/** Glitter on the ice: how many, over what depth. */
export const GLITTER = {
  full: 46,
  low: 16,
  far: -1.75,
  near: 0.3,
  h: { tall: 0.011, wide: 0.02 },
} as const;

/** Wild penguins far off at the shelf's edge: they run, flop on their bellies, slide the length of their track and go in. */
export const SLIDERS = {
  n: 4,
  low: 2,
  z: -1.8,
  everyS: 9,
  h: { tall: 0.013, wide: 0.022 },
  from: 0.5,
  to: -0.34,
} as const;
/** Light from a window lying on the ice. */
export const WARM = [1.0, 0.74, 0.42] as const;
