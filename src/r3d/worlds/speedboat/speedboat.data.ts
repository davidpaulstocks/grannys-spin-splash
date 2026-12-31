/**
 * Every number of the Speedboat's stage (docs/WORLD_SPEEDBOAT_2026-12-30.md): the sheet of painted things and where each stands, the boat's
 * outline, the sea and its waves, the spray, what lies ahead (the air is in `speedboatAir.data.ts`).
 * Placed as the Garden's flats are: `x` in half-widths of the view at rest, `z` a share of the eye's distance (behind the play plane is
 * negative), `h` a seen height as a share of the view's height. Things on the boat give `on`, a share of the deck's half width, instead of `x`.
 */

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  crest: [4, 4, 612, 92],
  wash: [4, 104, 130, 390],
  streak: [140, 104, 240, 44],
  puff: [140, 154, 130, 120],
  sparkle: [276, 154, 64, 64],
  light: [346, 154, 64, 64],
  blank: [416, 104, 24, 24],
  plume: [140, 280, 250, 290],
  sun: [446, 104, 170, 170],
  path: [446, 280, 170, 250],
  bridge: [624, 4, 800, 250],
  town: [624, 260, 540, 150],
  sail: [1170, 260, 150, 200],
  marker: [1326, 260, 84, 270],
  wheel: [624, 416, 180, 180],
  flag: [810, 416, 240, 150],
  pole: [1056, 416, 26, 330],
  skis: [1088, 466, 140, 330],
  screen: [4, 600, 612, 190],
  dash: [4, 796, 612, 200],
  seat: [624, 602, 220, 260],
  rope: [1234, 536, 190, 100],
  hatch: [1234, 642, 200, 130],
  lever: [1234, 778, 100, 130],
  cleat: [1340, 778, 120, 60],
  gunwale: [850, 760, 230, 50],
  rail: [624, 868, 456, 100],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type BoatProp = keyof typeof BOXES;

/** The boat seen from her stern: half her width at the play plane (half-widths of the view), where she starts to narrow, where her bow is. */
export const BOAT = {
  half: { tall: 1.14, wide: 0.96 },
  /** The near end, the end of the straight side and the tip of the bow. */
  near: 0.62,
  straight: -1.2,
  bow: -2.5,
  /** The gunwale's seen height, and how many pieces each side is drawn in. */
  lip: { tall: 0.016, wide: 0.028 },
  parts: 9,
  foreParts: 6,
  /** The grab rails: from, to, seen height. */
  rail: { from: -0.52, to: -1.14, h: { tall: 0.036, wide: 0.062 } },
  fore: [
    [1, 0.98, 0.94],
    [0.93, 0.9, 0.9],
  ],
  stripe: [1, 0.42, 0.62],
} as const;

export interface OnBoard {
  readonly prop: BoatProp;
  readonly on: number;
  readonly z: number;
  readonly h: { readonly tall: number; readonly wide: number };
  readonly flip?: boolean;
  /** Lies on the deck. */
  readonly flat?: boolean;
  /** Left out on a slow device. */
  readonly extra?: boolean;
  /** Raised off the deck by this seen height. */
  readonly up?: { readonly tall: number; readonly wide: number };
}

/** What stands on the boat, farthest first. The wheel, the screen and the flag have motion of their own (`boatLife.ts`). */
export const FITTINGS: readonly OnBoard[] = [
  { prop: 'screen', on: 0, z: -1.62, h: { tall: 0.074, wide: 0.13 }, up: { tall: 0.014, wide: 0.024 } },
  { prop: 'dash', on: 0, z: -1.5, h: { tall: 0.056, wide: 0.1 } },
  { prop: 'lever', on: 0.02, z: -1.44, h: { tall: 0.036, wide: 0.062 }, extra: true },
  { prop: 'wheel', on: 0.42, z: -1.42, h: { tall: 0.048, wide: 0.084 }, up: { tall: 0.016, wide: 0.028 } },
  { prop: 'seat', on: -0.44, z: -1.28, h: { tall: 0.074, wide: 0.128 } },
  { prop: 'seat', on: 0.44, z: -1.28, h: { tall: 0.074, wide: 0.128 }, flip: true },
  { prop: 'skis', on: 0.83, z: -1.0, h: { tall: 0.115, wide: 0.2 } },
];
/** What lies on her deck: drawn into the still stage. */
export const LYING: readonly OnBoard[] = [
  { prop: 'hatch', on: 0, z: -0.86, h: { tall: 0.06, wide: 0.1 }, flat: true },
  { prop: 'rope', on: -0.7, z: -0.78, h: { tall: 0.04, wide: 0.07 }, flat: true },
  { prop: 'cleat', on: -0.86, z: -0.4, h: { tall: 0.022, wide: 0.04 }, flat: true, extra: true },
  { prop: 'cleat', on: 0.86, z: -0.4, h: { tall: 0.022, wide: 0.04 }, flat: true, extra: true },
];
/** The flag on its staff at the port quarter. */
export const FLAG = { on: -0.93, z: -0.74, h: { tall: 0.13, wide: 0.24 }, cloth: 0.3, parts: 5, wave: 0.1 } as const;
export const WHEEL = { turn: 0.5, hz: 0.11 } as const;

/** The deck: one tile of teak on the floor and its picture's side. */
export const DECK = { tile: 360, tilePx: 256, far: -2.3, planks: 4 } as const;

/** The sea: its horizon, its colours from there to the stern, the haze over it. */
export const SEA = {
  far: -4.6,
  rows: 12,
  cols: 6,
  colours: [
    [1, 0.76, 0.56],
    [0.62, 0.62, 0.68],
    [0.2, 0.54, 0.7],
    [0.08, 0.46, 0.66],
    [0.05, 0.4, 0.62],
  ],
  haze: 0.12,
} as const;

/** The waves she runs over: rows from the horizon to the stern, how fast they come (shares of the eye's distance a second), the crest's seen height. */
export const WAVES = {
  n: 12,
  low: 7,
  start: -4.3,
  end: 0.7,
  speed: 0.62,
  h: { tall: 0.017, wide: 0.03 },
  segments: 5,
  /** How far a row bends back at its outer end, and how far its pieces ride up and down. */
  bend: 0.16,
  heave: 0.35,
  /** A crest is this much of its height at the horizon and at the stern. */
  grow: [0.7, 1.9],
} as const;

/** Foam: lines on the water that rush by, the white water along her sides, what her bow throws, a sheet of spray now and then. */
export const FOAM = {
  streaks: { full: 26, low: 12, w: 0.34, deep: 0.045, speed: 1.05 },
  wash: { parts: 5, w: 0.34, speed: 1.05, a: 0.95 },
  bow: { n: 7, low: 4, z: -2.0, lifeS: 0.85, h: { tall: 0.03, wide: 0.052 } },
  plume: { everyS: 2.9, forS: 1.0, z: -0.62, h: { tall: 0.13, wide: 0.23 } },
  glints: { full: 22, low: 9, h: { tall: 0.013, wide: 0.022 } },
} as const;

/** Ahead: the low sun, the bridge she is making for, the harbour town with its lights. */
export const AHEAD = {
  z: -4.2,
  sun: { tall: { x: 0.12, h: 0.085 }, wide: { x: 0.06, h: 0.15 } },
  bridge: { tall: { x: 0.12, h: 0.09 }, wide: { x: 0.06, h: 0.17 } },
  town: { tall: [{ x: 0.8, h: 0.032 }, { x: -0.92, h: 0.026 }], wide: [{ x: 0.8, h: 0.058 }, { x: -0.86, h: 0.048 }] },
  /** Lamps along the bridge and the quay, as shares of the bridge's picture: across, up. */
  lamps: [
    [0.245, 0.98],
    [0.755, 0.98],
    [0.12, 0.42],
    [0.31, 0.42],
    [0.42, 0.42],
    [0.58, 0.42],
    [0.69, 0.42],
    [0.88, 0.42],
  ],
  lampH: { tall: 0.02, wide: 0.034 },
  /** The horizon rocks a little: she is a small boat. */
  rock: { up: 0.0016, hz: 0.42 },
} as const;

/** Harbour posts with a green lamp that go by on either side, and one yacht far off. */
export const POSTS = { n: 3, x: { tall: [-1.9, 2.1, -2.5], wide: [-1.75, 1.8, -2.2] }, h: { tall: 0.07, wide: 0.125 }, speed: 0.62 } as const;
export const YACHT = { z: -3.5, h: { tall: 0.04, wide: 0.072 }, speed: 0.012, at: 0.5 } as const;
