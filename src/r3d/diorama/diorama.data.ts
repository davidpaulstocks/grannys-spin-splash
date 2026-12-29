/** Every number of the Garden diorama: the switches, the eye, the floor, the flats and where they stand. Lengths are logical px on the play plane unless said. */

import { DEEP, deepGardenOn } from './deepGarden.data';
import { deepenPlaces } from './deepGardenRules';

/** Whether the deeper Garden is on (see deepGarden.data.ts). */
const DEEPER = deepGardenOn();

/** The kill switch: false and no link shows it. It plays only behind `?diorama=1` in test-link builds, and is never dealt. */
export const DIORAMA_ON = true;
export const DIORAMA_PLACE = 'garden';

export const ART = {
  model: 'r3d/diorama/garden_stage.glb',
  atlas: 'r3d/diorama/garden_atlas.webp',
  grass: 'r3d/diorama/garden_grass.webp',
  props: 'r3d/diorama/garden_props.webp',
  cover: 'r3d/diorama/garden_cover.webp',
} as const;

/** The stage at rest as a picture, shown until it plays and where it cannot: the same garden either way. */
export const STILLS = {
  wide: { key: 'diorama_still', path: 'r3d/diorama/garden_still_wide.webp' },
  tall: { key: 'diorama_still_tall', path: 'r3d/diorama/garden_still_tall.webp' },
} as const;

/** The order `tools/r3d/models/garden_stage.py` numbers the flats in (by name). */
export const PARTS = [
  'blades',
  'bush',
  'can',
  'crown',
  'daisies',
  'marigolds',
  'shrub',
  'slat_a',
  'slat_b',
  'slat_c',
  'slat_d',
  'tulips',
] as const;
export type PartName = (typeof PARTS)[number];

/** Where the open sky lies in the atlas, px of 1024. */
export const SKY_BOX = { x: 674, y: 310, w: 160, h: 243 } as const;
export const ATLAS_PX = 1024;

/** The canvas under the game's. */
export const STAGE_LAYER = {
  zIndex: -1,
  pixelRatio: 1.5,
  pixelRatioLow: 1,
  /** The painted backdrop fades out over this long once the stage is up, ms. */
  fadeMs: 260,
} as const;

/** The eye: how far above the play plane's middle it stands (share of the view's height), and how far it slides with the aim and by itself. */
export const EYE = {
  up: DEEPER ? DEEP.eyeUp : { tall: 0.3, wide: 0.34 },
  /** Slide at the screen's edge, as a share of the eye's distance. */
  swayX: DEEPER ? DEEP.swayX : 0.11,
  swayY: 0.05,
  tauMs: 330,
  drift: 0.32,
  driftS: 9,
} as const;

/** The lawn: how far under the play line it lies, where the fence stands and how near it comes (shares of the eye's distance). */
export const FLOOR = {
  under: 6,
  fence: DEEPER ? DEEP.fenceZ : { tall: -0.62, wide: -0.7 },
  near: 0.62,
  /** One tile of grass (a light and a dark stripe) on the ground. */
  tile: 430,
} as const;

/** Light and air. Colours are as painted (0 to 1). */
export const AIR = {
  haze: [0.86, 0.93, 0.84],
  /** The share of haze at the fence and behind it. */
  atFence: DEEPER ? DEEP.airAtFence : 0.1,
  behind: DEEPER ? DEEP.airBehind : 0.26,
  shadow: [0.1, 0.24, 0.24],
  cast: 0.62,
  blob: 0.42,
  edgeWood: [0.52, 0.33, 0.24],
  edgeCard: [0.4, 0.55, 0.42],
  /** A shadow falls this far right and this far toward the eye for each px of height. */
  falls: { x: 0.5, z: 0.8 },
  ray: [1, 0.93, 0.66],
  rays: 0.2,
} as const;

/** One flat's place: `x` in half-widths of the view as seen at rest, `z` as a share of the eye's distance, `h` its height as seen, as a share of the view's height, `turn` in degrees. */
export interface Place {
  readonly part: PartName;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly turn?: number;
  readonly flip?: boolean;
  /** How bright, 1 as painted. */
  readonly lit?: number;
  /** Its foot this far above the lawn, as a share of its own height. */
  readonly lift?: number;
  /** Left out on a slow device. */
  readonly extra?: boolean;
}

export const FENCE = {
  /** The seen height (share of the view's height) and the width of a board to its height. */
  tall: { h: DEEPER ? DEEP.fenceH.tall : 0.27, gap: 0.16 },
  wide: { h: DEEPER ? DEEP.fenceH.wide : 0.42, gap: 0.16 },
  parts: ['slat_a', 'slat_d', 'slat_b', 'slat_c', 'slat_a', 'slat_c', 'slat_d', 'slat_b'],
  /** Each board's own height, turn (degrees) and light, in turn. */
  heights: [1, 1.05, 0.97, 1.02, 0.94, 1.03, 1.08, 0.98, 1.01, 0.95],
  turns: [2, -3, 4, -2, 1, -4, 3, -1, 2.5, -3],
  lights: [1, 0.95, 1.03, 0.97, 1.02, 0.93, 1, 1.04, 0.96],
  rail: [0.62, 0.4, 0.33],
} as const;

const TALL_BASE: readonly Place[] = [
  { part: 'bush', x: 0.72, z: -0.95, h: 0.42 },
  { part: 'shrub', x: 0.02, z: -0.9, h: 0.3, extra: true },
  { part: 'crown', x: -0.72, z: -0.78, h: 0.6 },
  { part: 'tulips', x: -0.52, z: -0.5, h: 0.105, turn: 6 },
  { part: 'marigolds', x: 0.5, z: -0.48, h: 0.1, turn: -8 },
  { part: 'daisies', x: -0.86, z: -0.36, h: 0.13, turn: 12 },
  { part: 'can', x: 0.84, z: -0.28, h: 0.105, turn: -14 },
  { part: 'marigolds', x: -1.02, z: -0.06, h: 0.19, turn: 14, flip: true },
  { part: 'tulips', x: 1, z: -0.02, h: 0.2, turn: -12 },
  { part: 'blades', x: -0.8, z: 0.62, h: 0.2, turn: 6, lit: 0.8 },
  { part: 'blades', x: 0.84, z: 0.64, h: 0.21, turn: -6, flip: true, lit: 0.76 },
];

/** The foreground blades stand nearer than the screen's foot even with the eye at its lowest, so their cut foot is never seen (it was, sideways, with the aim low). */
const WIDE_BASE: readonly Place[] = [
  { part: 'bush', x: 0.8, z: -1.1, h: 0.62 },
  { part: 'shrub', x: 0.1, z: -1, h: 0.36, extra: true },
  { part: 'crown', x: -0.8, z: -0.9, h: 0.92 },
  { part: 'tulips', x: -0.5, z: -0.56, h: 0.17, turn: 6 },
  { part: 'marigolds', x: 0.44, z: -0.54, h: 0.16, turn: -8 },
  { part: 'daisies', x: -0.8, z: -0.4, h: 0.21, turn: 12 },
  { part: 'can', x: 0.76, z: -0.34, h: 0.17, turn: -14 },
  { part: 'marigolds', x: -1, z: -0.1, h: 0.32, turn: 14, flip: true },
  { part: 'tulips', x: 0.98, z: -0.06, h: 0.33, turn: -12 },
  { part: 'blades', x: -0.8, z: 0.51, h: 0.34, turn: 6, lit: 0.8 },
  { part: 'blades', x: 0.84, z: 0.53, h: 0.36, turn: -6, flip: true, lit: 0.76 },
];

export const TALL: readonly Place[] = DEEPER ? deepenPlaces(TALL_BASE, true) : TALL_BASE;
export const WIDE: readonly Place[] = DEEPER ? deepenPlaces(WIDE_BASE, false) : WIDE_BASE;

/** Little wild flowers standing all over the lawn: x (half-widths), z (share of the eye's distance), height (share of `h`). */
export const WILD = {
  parts: ['tulips', 'daisies', 'tulips', 'marigolds'],
  h: { tall: 0.036, wide: 0.055 },
  at: [
    [0.1, -0.5, 0.8],
    [0.66, -0.36, 0.9],
    [-0.24, -0.42, 0.7],
    [-0.62, -0.22, 1],
    [0.5, -0.16, 0.8],
    [-0.5, 0.02, 0.9],
    [0.7, 0.08, 1.1],
    [0.56, 0.14, 0.7],
    [-0.72, 0.17, 1.2],
    [-0.6, 0.24, 0.8],
    [0.48, 0.32, 1],
  ],
} as const;

/** The game's own darkening over the backdrop (a tense wave, the screen's corners) is kept to this much over the stage, which has shade of its own. */
export const DIMS = { carn_dim: 0.14, carn_vignette: 0.35 } as const;

/** Creatures on the stage: their size at the far top and at the play line, and the small shadow they drop on the lawn. */
export const ACTORS = {
  max: 26,
  far: DEEPER ? DEEP.actorFar : 0.84,
  near: 1.1,
  /** A shadow is gone when its owner's feet are this share of the field above the lawn. */
  fadeBy: 0.16,
  wide: 0.42,
  flat: 0.3,
  dark: 0.5,
} as const;
