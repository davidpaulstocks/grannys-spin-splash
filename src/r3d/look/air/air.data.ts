/**
 * The Garden's sky, light and air (docs/GARDEN_LOOK_BRIEF_2026-12-29.md): a golden hour in a painted paper theatre, lit by one low warm sun
 * from the upper left. Every number of it is here; one switch takes all of it away (`?air=0` in a test-link build).
 */

import { featureOn } from '../../../systems/featureSwitch';

/** The kill switch: false and the stage is exactly as it was. */
export const AIR_ON = true;
export const AIR_PARAM = 'air';

export const airOn = (): boolean => featureOn(AIR_PARAM, AIR_ON);

type Rgb = readonly [number, number, number];

/** The painted sky is multiplied by these from the top of the dome to its foot: cool above, a warm band at the horizon. */
export const SKY_BANDS: readonly { readonly t: number; readonly rgb: Rgb }[] = [
  { t: 0, rgb: [0.8, 0.9, 1.04] },
  { t: 0.42, rgb: [0.98, 0.98, 0.98] },
  { t: 0.72, rgb: [1.14, 0.99, 0.78] },
  { t: 1, rgb: [1.08, 0.94, 0.8] },
];

/** The film's colour (kit 87), in the stage's shader: warm amber lights, teal-green shadows, a little less colour; creatures are not in this material and are left as painted. */
export const GRADE = {
  sat: 0.93,
  /** How far an S-curve pushes the lights up and the darks down (0 none). */
  contrast: 0.34,
  light: [1.05, 1.0, 0.9] as Rgb,
  dark: [0.85, 1.0, 1.05] as Rgb,
  /** Where the lights begin (luma). */
  from: 0.22,
  to: 0.75,
  /** The far haze, tinted bluer than the near (a multiplier on the haze colour). */
  far: [0.9, 0.97, 1.07] as Rgb,
} as const;

/** The sun's glow and its beams. Positions are shares of the half width and of the view's height. */
export const SUN = {
  colour: [1, 0.76, 0.38] as Rgb,
  glow: { x: -0.62, y: 0.46, size: 0.75, alpha: 0.5, z: -2 },
  /** Beams: where they start at the top (a share of the half width), how wide, how deep, how strong, and how far they lean. */
  beams: [
    { x: -0.86, w: 0.26, z: -0.5, a: 1, lean: 0.55 },
    { x: -0.5, w: 0.14, z: -0.42, a: 0.7, lean: 0.52 },
    { x: -0.1, w: 0.18, z: -0.36, a: 0.55, lean: 0.5 },
    { x: 0.4, w: 0.15, z: -0.3, a: 0.4, lean: 0.46 },
  ],
  alpha: 0.8,
  /** The beam's top is this share of the half height up (it starts beyond the screen's edge). */
  topShare: 0.7,
} as const;

/** The lawn's dappled shade near the eye, and the mist low on the far lawn. */
export const DAPPLE = {
  zFrom: 0.04,
  zTo: 0.6,
  /** One tile of the noise on the ground, px. */
  scale: 400,
  drift: [0.011, 0.004] as readonly [number, number],
  shade: [0.06, 0.15, 0.17] as Rgb,
  alpha: 0.42,
  /** The middle (where the blaster and the aim live) is kept clear: no shade within this share of the half width. */
  clear: 0.24,
  lit: [1, 0.86, 0.5] as Rgb,
  litAlpha: 0.06,
} as const;

export const MIST = {
  /** Cards: depth (share of the eye's distance), height (share of the view's), strength, speed. */
  cards: [
    { z: -1.5, h: 0.07, a: 0.7, speed: 0.004 },
    { z: -1.15, h: 0.06, a: 0.5, speed: -0.006 },
    { z: -0.85, h: 0.045, a: 0.36, speed: 0.005 },
  ],
  colour: [1, 0.93, 0.76] as Rgb,
} as const;

/** Pollen (and dust) in the light, and petals on the breeze. Fewer on a weak device. */
export const FLOATERS = {
  motes: { full: 48, low: 15, size: [3, 8] as readonly [number, number] },
  petals: { full: 9, low: 4, size: [13, 21] as readonly [number, number] },
  moteColour: [1, 0.9, 0.6] as Rgb,
  petalColours: [
    [1, 0.72, 0.8],
    [1, 0.9, 0.82],
    [1, 0.76, 0.5],
    [0.96, 0.62, 0.7],
  ] as readonly Rgb[],
} as const;

/** The edges: a vignette that leans the light to the sun's side, and a hint of grain (not on a weak device). */
export const SCREEN = {
  edge: 0.46,
  shade: [0.05, 0.1, 0.13] as Rgb,
  /** The sun's side: warm lift at the upper left, a cooler dark at the lower right. */
  warm: [1, 0.7, 0.34] as Rgb,
  warmAmount: 0.2,
  coolAmount: 0.2,
  grain: 0.022,
} as const;

/** The camera's breath (kit 84/85): a very small spring-damped drift of the eye, in shares of the eye's distance (0.2 degree is about 0.0035). None on a weak device or while a pull is charging. */
export const LIFE = {
  x: 0.0035,
  y: 0.002,
  periodS: [11, 7.5] as readonly [number, number],
  /** The spring: stiffness (per s squared) and damping (per s). */
  k: 6,
  c: 4.5,
  /** A charge (the eye drawn back by more than this share) stills it. */
  stillAt: 0.02,
} as const;

/** The air of one place: its sun, mist, floating specks and screen edge (`null` dapple: no shade on the floor). The Garden's is above; a place may bring its own (`src/r3d/worlds/`). */
export interface AirLook {
  readonly SUN: {
    readonly colour: Rgb;
    readonly glow: { readonly x: number; readonly y: number; readonly size: number; readonly alpha: number; readonly z: number };
    readonly beams: readonly { readonly x: number; readonly w: number; readonly z: number; readonly a: number; readonly lean: number }[];
    readonly alpha: number;
    readonly topShare: number;
  };
  readonly DAPPLE: typeof DAPPLE | null;
  readonly MIST: {
    readonly cards: readonly { readonly z: number; readonly h: number; readonly a: number; readonly speed: number }[];
    readonly colour: Rgb;
  };
  readonly FLOATERS: {
    readonly motes: { readonly full: number; readonly low: number; readonly size: readonly [number, number] };
    readonly petals: { readonly full: number; readonly low: number; readonly size: readonly [number, number] };
    readonly moteColour: Rgb;
    readonly petalColours: readonly Rgb[];
  };
  readonly SCREEN: {
    readonly edge: number;
    readonly shade: Rgb;
    readonly warm: Rgb;
    readonly warmAmount: number;
    readonly coolAmount: number;
    readonly grain: number;
  };
}

export const GARDEN_AIR: AirLook = { SUN, DAPPLE, MIST, FLOATERS, SCREEN };
