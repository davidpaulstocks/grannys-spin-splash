/** Every number of the painted look: the washes, the brush, the ink line and each place's light. Colours are multipliers or 0xRRGGBB as a painter sees them (sRGB). */

import { featureOn } from '../../systems/featureSwitch';
import { COLOUR } from '../../utils/colour';
import { lightRow } from '../light/lightRules';

/** The kill switch: false draws the flat two-step toon as before. */
export const R3D_PAINT_ON = true;

/** Under this many frames a second over a whole watch window the paint is given up first, before pixels and before the overlay. */
export const PAINT_MIN_FPS = 28;

/** What a surface is made of: each has its own wash (a row of the ramp) and its own marks. 1 is what an unmarked shape reads as, so real looks start at 2. */
export const LOOKS = {
  plain: 2,
  glove: 3,
  finger: 4,
  bangle: 5,
  fur: 6,
  sleeve: 7,
  wood: 8,
  leather: 9,
  rubber: 10,
  wet: 11,
  metal: 12,
  /** The Garden's scarecrow: burlap and pumpkin under a soft, many-stepped wash, so a big body reads rounded and painted, not cut. */
  straw: 13,
} as const;
export type Look = keyof typeof LOOKS;

/** A wash from full shadow (0) to full light (1): where, and what it keeps of red, green and blue. Shadows go cool and stay rich; the pigment pools a little darker just inside the shadow's edge. */
export type Wash = readonly (readonly [at: number, r: number, g: number, b: number])[];

export const WASHES: Readonly<Record<Look, Wash>> = {
  plain: [
    [0, 0.54, 0.48, 0.78],
    [0.3, 0.68, 0.61, 0.87],
    [0.43, 0.63, 0.56, 0.8],
    [0.53, 0.93, 0.91, 0.97],
    [0.72, 1.0, 1.0, 1.0],
    [0.86, 1.07, 1.05, 1.03],
    [1, 1.2, 1.16, 1.1],
  ],
  glove: [
    [0, 0.62, 0.63, 0.86],
    [0.28, 0.74, 0.75, 0.94],
    [0.42, 0.71, 0.71, 0.9],
    [0.51, 0.93, 0.92, 1],
    [0.66, 1.01, 1.01, 1.03],
    [1, 1.06, 1.06, 1.06],
  ],
  finger: [
    [0, 0.62, 0.63, 0.86],
    [0.28, 0.74, 0.75, 0.94],
    [0.42, 0.71, 0.71, 0.9],
    [0.51, 0.93, 0.92, 1],
    [0.66, 1.01, 1.01, 1.03],
    [1, 1.06, 1.06, 1.06],
  ],
  bangle: [
    [0, 0.58, 0.42, 0.5],
    [0.42, 0.68, 0.5, 0.45],
    [0.56, 0.95, 0.88, 0.7],
    [0.8, 1.08, 1.08, 1],
    [1, 1.2, 1.24, 1.5],
  ],
  fur: [
    [0, 0.66, 0.66, 0.88],
    [0.42, 0.76, 0.76, 0.93],
    [0.54, 0.95, 0.94, 1],
    [1, 1.06, 1.06, 1.06],
  ],
  sleeve: [
    [0, 0.64, 0.54, 0.8],
    [0.32, 0.76, 0.64, 0.86],
    [0.44, 0.71, 0.6, 0.8],
    [0.54, 0.95, 0.92, 0.97],
    [1, 1.06, 1.08, 1.05],
  ],
  wood: [
    [0, 0.46, 0.38, 0.7],
    [0.32, 0.6, 0.5, 0.74],
    [0.44, 0.55, 0.46, 0.66],
    [0.54, 0.93, 0.9, 0.9],
    [0.72, 1.16, 1.14, 1.02],
    [1, 1.5, 1.54, 1.36],
  ],
  leather: [
    [0, 0.6, 0.54, 1],
    [0.34, 0.8, 0.7, 1.05],
    [0.46, 0.76, 0.68, 0.95],
    [0.57, 1.15, 1.1, 1.12],
    [0.8, 1.4, 1.36, 1.3],
    [1, 1.6, 1.6, 1.6],
  ],
  rubber: [
    [0, 0.62, 0.48, 0.78],
    [0.36, 0.76, 0.6, 0.86],
    [0.47, 0.72, 0.56, 0.8],
    [0.56, 0.96, 0.92, 0.97],
    [1, 1.06, 1.22, 1.12],
  ],
  wet: [
    [0, 0.58, 0.62, 0.88],
    [0.34, 0.7, 0.74, 0.94],
    [0.46, 0.7, 0.74, 0.92],
    [0.6, 0.98, 0.98, 1],
    [0.8, 1.08, 1.05, 1.01],
    [1, 1.26, 1.18, 1.06],
  ],
  straw: [
    [0, 0.6, 0.53, 0.82],
    [0.26, 0.7, 0.63, 0.88],
    [0.44, 0.8, 0.74, 0.92],
    [0.6, 0.94, 0.9, 0.97],
    [0.78, 1.02, 1.0, 1.0],
    [1, 1.12, 1.1, 1.05],
  ],
  metal: [
    [0, 0.54, 0.45, 0.6],
    [0.4, 0.68, 0.57, 0.66],
    [0.47, 0.64, 0.53, 0.6],
    [0.57, 0.96, 0.92, 0.88],
    [0.8, 1.1, 1.1, 1.06],
    [1, 1.32, 1.34, 1.46],
  ],
};

/** The ramp picture: this wide, one row a look (the first two spare), and the most a wash may brighten by. */
export const RAMP = { width: 64, top: 1.6 } as const;

/** The brush picture: a tile of soft washes, long strokes, paper tooth and a second wash. Made in code, so nothing is downloaded. */
export const BRUSH = { size: 128, seed: 20261228 } as const;

/** How the brush touches the shade. */
export const STROKE = {
  /** Tiles of the brush a unit of the launcher's own space. */
  tile: 0.85,
  /** A shot is one unit round and small on screen: its tiles. */
  tileShot: 0.16,
  /** How far the washes and the strokes push the shadow's edge about. */
  edgeWash: 0.26,
  edgeStroke: 0.14,
  /** How much they mottle the colour itself. */
  mottle: 0.2,
  streak: 0.1,
  /** The smooth things take this share of the mottle. */
  smooth: 0.22,
  /** Colours are laid on this much richer than they are flat. */
  rich: 1.14,
  /** The paper's tooth on the screen: device px a tile, and how strong. */
  paperPx: 256,
  paper: 0.035,
} as const;

/**
 * A creature's front is never in shadow: what faces the eye is lit at least this much (`lit`, a cosine to the key), fully from `to`
 * and not at all below `from` (the cosine of its normal to the eye), so the sides and the underneath keep their form. Without it the
 * muzzle and cheeks of a creature facing the player sat on the edge of the key's shade and smudged (the owner's front bunny).
 * `?frontlit=0` in a test-link build puts it back as it was.
 */
export const FRONT_FILL = { lit: 0.7, from: 0.4, to: 0.8 } as const;
export const FRONTLIT_ON = true;
export const FRONTLIT_PARAM = 'frontlit';
export const frontLitOn = (): boolean => featureOn(FRONTLIT_PARAM, FRONTLIT_ON);

/** Pale cloth takes the shadow sooner, or it has no shape. */
export const TURN_AWAY = 0.13;

/** Light at the edges. */
export const EDGE = {
  rimFrom: 0.58,
  rimGain: 0.5,
  /** Pigment gathers at the far edge of a shape. */
  pool: 0.2,
  bounce: 0.3,
} as const;

/**
 * A thing of gold (`R3D_GOLD`, the loot) under a violet light: violet over yellow is brown, so as the light's blue rises over its green
 * from `from` to `to` the gold is lit by `warm` instead, never darker than `least` of it. Under any other light nothing changes.
 */
export const GOLD_LIGHT = { from: 0.05, to: 0.13, warm: 0xffffa6, least: 1 } as const;

/** Highlights laid on in thick white: where they start (the cosine to the half way), how soft, how strong. */
export const SHINE_AT = {
  plain: { from: 0.95, soft: 0.03, gain: 0.34 },
  wood: { from: 0.955, soft: 0.03, gain: 0.26 },
  straw: { from: 0.92, soft: 0.06, gain: 0.2 },
  leather: { from: 0.93, soft: 0.05, gain: 0.3 },
  rubber: { from: 0.9, soft: 0.03, gain: 0.6 },
  wet: { from: 0.945, soft: 0.02, gain: 0.85 },
  bangle: { from: 0.9, soft: 0.05, gain: 0.9 },
} as const;

/** The marks a painter would draw on: how strong the drawn lines are, and the grain, stitches, print and glint. */
export const MARKS = {
  line: 0.8,
  grain: 0.5,
  grainLines: 5,
  stitches: 13,
  glow: 0.3,
  glintMs: 2600,
  sleeveBase: 0xffa9c6,
  petal: 0xfff1f0,
  petalAlt: 0xf0628f,
  heart: COLOUR.sunnyGold,
  gold: 0xf2b43a,
} as const;

/** The ink line: its width on the lit and the shaded side (of the plain outline's), how much it wanders, how often. */
export const INK_LINE = { lit: 0.5, shade: 1.1, wobble: 0.2, often: 34 } as const;

/** Rounding a coarse shape off: how much of the curve is taken, and the least push worth a new point (own units). */
export const ROUND = { push: 0.56, least: 0.003 } as const;

/** The shadow on the ground: how far it falls from the grip (shares of the launcher's height), how big, how dark. */
export const GROUND = { x: 0.34, y: 0.3, width: 2.1, height: 0.8, alpha: 0.42 } as const;

/** A place's light, read off its painted backdrop. */
export interface PlaceLight {
  /** The way to the key light, as the eye sees it. */
  readonly key: { readonly x: number; readonly y: number; readonly z: number };
  readonly keyColour: number;
  /** What the shadows fill with. */
  readonly fill: number;
  readonly rim: number;
  /** Light thrown up by the ground. */
  readonly ground: number;
  /** The air's colour, and how much of it lies over a thing this near. */
  readonly fog: number;
  readonly fogShare: number;
  /** The colour of the ground's shadow, and the ink where it is lit and where it is not. */
  readonly shadow: number;
  readonly inkLit: number;
  readonly inkDeep: number;
}

const GARDEN: PlaceLight = {
  key: { x: -0.58, y: 0.66, z: 0.62 },
  keyColour: 0xfffaee,
  fill: 0xebeeff,
  rim: 0xffe2a6,
  ground: 0x9cc985,
  fog: 0xb9d9a6,
  fogShare: 0.03,
  shadow: 0x2f5a4c,
  inkLit: 0x54304a,
  inkDeep: 0x231f45,
};

/** The light of `placeId`: its row's (`light/lightRows.data.ts`), or this plain Garden's with the rows switched off. */
export const lightOf = (placeId: string | undefined): PlaceLight =>
  lightRow(placeId)?.near ?? GARDEN;
