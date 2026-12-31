/**
 * The time of day of each world: one row a place, for the 3D stage (`stage`) and for whatever stands on it
 * or in Granny's hands (`near`, what `paint/paintUniforms.ts` is lit by). How to add a world is in
 * docs/GARDEN_FIRST30_2026-12-29.md, E. Colours are 0xRRGGBB as a painter sees them; multipliers are
 * three numbers about 1. Only the Garden stands in 3D today: the other rows wait for their stages (their
 * `near` half already lights the 3D launcher there).
 */

import { airOn } from '../look/air/air.data';
import { BOWLING_LIGHT } from '../worlds/bowling/bowling.light.data';
import type { PlaceLight } from '../paint/paint.data';
import { OFFICE_LIGHT } from '../worlds/office/office.light.data';
import { CAR_LIGHT } from '../worlds/car/car.light.data';
import { DESERT_LIGHT } from '../worlds/desert/desert.light.data';
import { SALOON_LIGHT } from '../worlds/saloon/saloon.light.data';
import { JUNGLE_LIGHT } from '../worlds/jungle/jungle.light.data';
import { DINO_LIGHT } from '../worlds/dino/dino.light.data';
import { BEACH_LIGHT } from '../worlds/beach/beach.light.data';
import { SPEEDBOAT_LIGHT } from '../worlds/speedboat/speedboat.light.data';
import { SEA_LIGHT } from '../worlds/sea/sea.light.data';
import { CASTLE_LIGHT } from '../worlds/castle/castle.light.data';
import { HAUNTED_LIGHT } from '../worlds/haunted/haunted.light.data';
import { SPACE_LIGHT } from '../worlds/space/space.light.data';
import { SHIP_LIGHT } from '../worlds/ship/ship.light.data';
import { MOUNTAINS_LIGHT } from '../worlds/mountains/mountains.light.data';
import { ANTARCTICA_LIGHT } from '../worlds/antarctica/antarctica.light.data';
import { STADIUM_LIGHT } from '../worlds/stadium/stadiumLight.data';
import { CRICKET_LIGHT } from '../worlds/cricket/cricketLight.data';
import { TRAIN_LIGHT } from '../worlds/train/train.light.data';

/** The kill switch: false (or `?light=0` in a test link) gives every world the plain Garden light of before. */
export const LIGHT_ROWS_ON = true;

export type Mul = readonly [number, number, number];
export type TimeOfDay = 'golden' | 'morning' | 'noon' | 'afternoon' | 'dusk' | 'night';

export interface StageLight {
  /** What the sun does to painted flats, props, lawn and card edges; and the open sky and its clouds. */
  readonly sun: Mul;
  readonly sky: Mul;
  /** The air between the eye and what is far, and the colour of shadows on the ground. */
  readonly haze: Mul;
  readonly shadow: Mul;
  /** The sunbeams (over their own pale gold): colour, with 0 to put them out. */
  readonly ray: Mul;
}

export interface LightRow {
  readonly time: TimeOfDay;
  readonly near: PlaceLight;
  readonly stage: StageLight;
}

/** The Garden late in the afternoon: a low warm sun from the left, long cool shadows, honey in the air. */
const GARDEN_PLAIN: LightRow = {
  time: 'golden',
  near: {
    key: { x: -0.7, y: 0.5, z: 0.6 },
    keyColour: 0xffefc9,
    fill: 0xe2e0ff,
    rim: 0xffcf7a,
    ground: 0xb4c777,
    fog: 0xe6d49a,
    fogShare: 0.04,
    shadow: 0x34506a,
    inkLit: 0x5c3040,
    inkDeep: 0x231f45,
  },
  stage: {
    sun: [1.07, 1.0, 0.86],
    sky: [1.08, 0.97, 0.88],
    haze: [0.98, 0.9, 0.72],
    shadow: [0.13, 0.2, 0.3],
    ray: [1.25, 1.02, 0.72],
  },
};

/** The Garden's golden hour as the air lays it (look/air): a lower, warmer sun, a cooler fill, a deeper teal shadow. */
const GARDEN_GOLDEN: LightRow = {
  ...GARDEN_PLAIN,
  near: {
    ...GARDEN_PLAIN.near,
    key: { x: -0.78, y: 0.4, z: 0.6 },
    keyColour: 0xffe2a8,
    fill: 0xbccdf0,
    rim: 0xffb85a,
    shadow: 0x2a4860,
  },
  stage: { ...GARDEN_PLAIN.stage, sun: [1.06, 1.0, 0.88] },
};

const GARDEN: LightRow = airOn() ? GARDEN_GOLDEN : GARDEN_PLAIN;

/** The Kitchen: a bright morning window. */
const KITCHEN: LightRow = {
  time: 'morning',
  near: {
    key: { x: -0.5, y: 0.7, z: 0.6 },
    keyColour: 0xfffaf0,
    fill: 0xe6f0ff,
    rim: 0xffe9c0,
    ground: 0xe8cfa8,
    fog: 0xf2ead8,
    fogShare: 0.02,
    shadow: 0x5a4a52,
    inkLit: 0x54304a,
    inkDeep: 0x231f45,
  },
  stage: {
    sun: [1.03, 1.02, 0.98],
    sky: [1.02, 1.02, 1.0],
    haze: [0.95, 0.93, 0.87],
    shadow: [0.3, 0.24, 0.28],
    ray: [1.0, 1.0, 0.9],
  },
};

/** The Workshop: one warm bulb in a brown shed. */
const WORKSHOP: LightRow = {
  time: 'afternoon',
  near: {
    key: { x: -0.35, y: 0.8, z: 0.5 },
    keyColour: 0xffe9c4,
    fill: 0xcfd2f0,
    rim: 0xffc07a,
    ground: 0xc79a6a,
    fog: 0xc9a47c,
    fogShare: 0.05,
    shadow: 0x3e2e3a,
    inkLit: 0x5a3038,
    inkDeep: 0x221d3c,
  },
  stage: {
    sun: [1.04, 0.95, 0.84],
    sky: [0.96, 0.9, 0.86],
    haze: [0.8, 0.66, 0.5],
    shadow: [0.18, 0.13, 0.18],
    ray: [1.2, 0.95, 0.6],
  },
};

/** The Toy Shop: noon through a coloured shop front. */
const TOYSHOP: LightRow = {
  time: 'noon',
  near: {
    key: { x: -0.4, y: 0.78, z: 0.6 },
    keyColour: 0xfffdf6,
    fill: 0xf0e2ff,
    rim: 0xffd9ea,
    ground: 0xe9b8a0,
    fog: 0xf3dbe6,
    fogShare: 0.02,
    shadow: 0x54406a,
    inkLit: 0x5a2f55,
    inkDeep: 0x261f4a,
  },
  stage: {
    sun: [1.02, 1.0, 1.01],
    sky: [1.02, 0.99, 1.03],
    haze: [0.95, 0.88, 0.92],
    shadow: [0.26, 0.2, 0.34],
    ray: [1.0, 0.95, 0.95],
  },
};

/** The Funfair: dusk, the lamps just lit. */
const FUNFAIR: LightRow = {
  time: 'dusk',
  near: {
    key: { x: -0.62, y: 0.42, z: 0.68 },
    keyColour: 0xffd9b0,
    fill: 0xc3b8f2,
    rim: 0xff9f7a,
    ground: 0xb58a9c,
    fog: 0xd59aa8,
    fogShare: 0.06,
    shadow: 0x33265a,
    inkLit: 0x5a2a4a,
    inkDeep: 0x1f1a45,
  },
  stage: {
    sun: [1.03, 0.88, 0.84],
    sky: [1.05, 0.82, 0.88],
    haze: [0.86, 0.6, 0.68],
    shadow: [0.16, 0.11, 0.3],
    ray: [1.2, 0.75, 0.55],
  },
};

/** The Disco: night, lit from above by the ball. */
const DISCO: LightRow = {
  time: 'night',
  near: {
    key: { x: -0.2, y: 0.9, z: 0.45 },
    keyColour: 0xf0dcff,
    fill: 0xa9a6f0,
    rim: 0x8fe4ff,
    ground: 0xc07ad0,
    fog: 0x6a4fa8,
    fogShare: 0.07,
    shadow: 0x1f1648,
    inkLit: 0x4a2a6a,
    inkDeep: 0x18143c,
  },
  stage: {
    sun: [0.86, 0.78, 1.0],
    sky: [0.6, 0.52, 0.85],
    haze: [0.42, 0.3, 0.62],
    shadow: [0.1, 0.07, 0.26],
    ray: [0.8, 0.7, 1.4],
  },
};

/** By place id, in the journey's order. A place with none has the Garden's. */
export const LIGHT_ROWS: Readonly<Record<string, LightRow>> = {
  garden: GARDEN,
  kitchen: KITCHEN,
  workshop: WORKSHOP,
  toyshop: TOYSHOP,
  funfair: FUNFAIR,
  disco: DISCO,
  office: OFFICE_LIGHT,
  bowling: BOWLING_LIGHT,
  stadium: STADIUM_LIGHT,
  cricket: CRICKET_LIGHT,
  car: CAR_LIGHT,
  train: TRAIN_LIGHT,
  saloon: SALOON_LIGHT,
  desert: DESERT_LIGHT,
  jungle: JUNGLE_LIGHT,
  dino: DINO_LIGHT,
  beach: BEACH_LIGHT,
  speedboat: SPEEDBOAT_LIGHT,
  sea: SEA_LIGHT,
  castle: CASTLE_LIGHT,
  haunted: HAUNTED_LIGHT,
  space: SPACE_LIGHT,
  ship: SHIP_LIGHT,
  mountains: MOUNTAINS_LIGHT,
  antarctica: ANTARCTICA_LIGHT,
};
