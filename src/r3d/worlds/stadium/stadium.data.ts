/**
 * Every number of the Football Stadium's stage (docs/WORLD_STADIUM_2026-12-30.md): the sheet of painted things and where each stands,
 * the pitch's lines, the goal, the ad boards, the stands (the switch and the air are in `stadiumGate.data.ts`). Placed as the Garden's flats are: `x` in half-widths of the view
 * at rest, `z` a share of the eye's distance (behind the play plane is negative), `h` a seen height as a share of the view's height.
 */

import type { SetProp } from '../propSet';

/** The sheet: where each thing is painted, [x, y, w, h] in px of `SHEET`. */
export const SHEET = { w: 1536, h: 1024 } as const;
export const BOXES = {
  crowd_a: [4, 4, 760, 96],
  crowd_b: [772, 4, 760, 96],
  crowd_c: [4, 108, 760, 96],
  crowd_d: [772, 108, 760, 96],
  band: [4, 212, 760, 60],
  net: [772, 212, 256, 128],
  white: [1036, 212, 24, 24],
  screen: [4, 280, 420, 270],
  pylon: [1068, 212, 200, 470],
  bunting: [432, 280, 332, 110],
  ad_ball: [4, 558, 300, 84],
  ad_star: [312, 558, 300, 84],
  ad_note: [620, 558, 300, 84],
  ad_drop: [4, 650, 300, 84],
  ad_boot: [312, 650, 300, 84],
  cones: [620, 650, 200, 130],
  crate: [828, 650, 190, 150],
  camera: [1276, 212, 160, 240],
  bag: [4, 742, 230, 130],
  shelter: [242, 788, 400, 230],
} as const satisfies Readonly<Record<string, readonly [number, number, number, number]>>;
export type StadiumProp = keyof typeof BOXES;
export const ADS: readonly StadiumProp[] = ['ad_ball', 'ad_star', 'ad_note', 'ad_drop', 'ad_boot'];
export const CROWDS: readonly StadiumProp[] = ['crowd_a', 'crowd_c', 'crowd_b', 'crowd_d'];

/** What stands about the pitch, for an upright view and a sideways one (`extra`: left out on a slow device). */
type Placed = SetProp & { readonly prop: StadiumProp };
export const THINGS_TALL: readonly Placed[] = [
  { prop: 'bunting', x: 0.02, z: -1.5, h: 0.062, lift: 1.7, sway: 0.25 },
  { prop: 'shelter', x: -0.8, z: -1.3, h: 0.075, lit: 0.96 },
  { prop: 'camera', x: 0.72, z: -1.22, h: 0.085 },
  { prop: 'crate', x: -0.92, z: -0.62, h: 0.06 },
  { prop: 'cones', x: 0.93, z: -0.5, h: 0.055, extra: true },
  { prop: 'bag', x: 0.92, z: -0.2, h: 0.052, extra: true },
];
export const THINGS_WIDE: readonly Placed[] = [
  { prop: 'bunting', x: 0.4, z: -1.5, h: 0.09, lift: 1.5, sway: 0.25 },
  { prop: 'shelter', x: -0.78, z: -1.2, h: 0.15, lit: 0.96 },
  { prop: 'camera', x: 0.62, z: -1.16, h: 0.15 },
  { prop: 'crate', x: -0.9, z: -0.7, h: 0.1 },
  { prop: 'cones', x: 0.9, z: -0.6, h: 0.09, extra: true },
  { prop: 'bag', x: 0.92, z: -0.16, h: 0.11, extra: true },
];

/** The pitch: one tile holds a light and a dark band of mown grass. Lines are `w` px wide on the play plane; half-widths are half-widths of the view, real (not as seen). */
export const PITCH = {
  tile: 520,
  tilePx: 256,
  line: 9,
  colour: [0.98, 0.99, 0.96],
  alpha: 0.86,
  /** How far in front of the fence line the goal line lies. */
  goalLine: 0.05,
  six: { half: 1.25, deep: 0.3 },
  box: { half: 2.05, deep: 0.82 },
  spot: 0.6,
  arc: 0.42,
} as const;

/** The goal: half its width, its height as seen, its posts and how far its net goes back. */
export const GOAL = {
  half: { tall: 0.8, wide: 0.52 },
  h: { tall: 0.1, wide: 0.16 },
  post: 0.005,
  deep: 0.13,
  white: [1, 0.99, 0.95],
} as const;

/** The boards round the pitch: height as seen, gap behind the goal line, width to height, thickness (share of the eye's distance). */
export const BOARDS = { h: { tall: 0.028, wide: 0.045 }, back: 0.2, thick: 0.02 } as const;

/** The stands: rows of the lower and the upper tier, the step up and back of each, the band between them, and how far their ends bend toward the eye. */
export const STANDS = {
  back: 0.3,
  lower: 3,
  upper: 3,
  /** Seen heights, shares of the view's height. */
  first: { tall: 0.02, wide: 0.026 },
  rise: { tall: 0.02, wide: 0.024 },
  band: { tall: 0.018, wide: 0.024 },
  crowd: { tall: 0.036, wide: 0.046 },
  /** Shares of the eye's distance. */
  tread: 0.07,
  bend: 0.55,
  /** One painted strip of crowd is this many of its own heights wide. */
  segments: 12,
  /** Modelled fans along each of the lower rows (fewer on a slow device). */
  fans: { full: [26, 20], low: [14] },
  concrete: [0.42, 0.45, 0.6],
  sway: 0.32,
} as const;

/** The two lamp towers and the big screen, behind the stands. */
export const TOWERS = {
  x: { tall: 0.66, wide: 0.6 },
  h: { tall: 0.235, wide: 0.33 },
  z: -2.75,
  screen: { h: { tall: 0.075, wide: 0.1 }, z: -2.62, lift: { tall: 1.65, wide: 1.2 } },
} as const;

/** The crowd's clothes and skin (0 to 1): the painted backdrop's pink, blue, gold and cream, and people of every shade. */
export const CLOTHES = [
  [0.95, 0.42, 0.62],
  [0.3, 0.6, 0.86],
  [0.98, 0.76, 0.28],
  [0.96, 0.93, 0.85],
  [0.95, 0.52, 0.28],
  [0.42, 0.74, 0.6],
] as const;
export const SKIN = [
  [0.98, 0.8, 0.66],
  [0.62, 0.4, 0.28],
  [0.86, 0.62, 0.44],
  [0.42, 0.27, 0.2],
  [0.95, 0.74, 0.58],
] as const;
export const HAIR = [
  [0.24, 0.16, 0.16],
  [0.55, 0.32, 0.18],
  [0.9, 0.72, 0.38],
  [0.16, 0.14, 0.2],
] as const;

/** Flashes of cameras in the stands and fans who jump. */
export const LIFE = {
  flashes: { full: 5, low: 2 },
  everyS: [0.5, 2.6],
  flashS: 0.16,
  jumpers: 3,
  jumpS: 0.7,
  restS: [0.6, 3],
} as const;
