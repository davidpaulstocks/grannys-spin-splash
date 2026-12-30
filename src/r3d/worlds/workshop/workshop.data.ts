/**
 * Every number of the Workshop's 3D stage: a plank back wall and floor drawn by code (`tools/r3d/props/pack_workshop.py`), and
 * Blender-modelled props (pegboard, shelf, workbench, crates, barrel, tyres, anvil, gears, lamp, ladder, window) hung on the wall or
 * stood on the floor. Lengths are shares as in `diorama/diorama.data.ts`. One switch takes it away (`?workshop=0` in a test-link build).
 */

import { featureOn } from '../../../systems/featureSwitch';
import type { AirSpec } from '../airSpec';
import type { SetProp } from '../propSet';

export const WORKSHOP_3D_ON = true;
export const WORKSHOP_PARAM = 'workshop';
export const workshopOn = (): boolean => featureOn(WORKSHOP_PARAM, WORKSHOP_3D_ON);

export const WORKSHOP_ART = {
  atlas: 'r3d/diorama/workshop_atlas.webp',
  floor: 'r3d/diorama/workshop_floor.webp',
  props: 'r3d/diorama/workshop_props.webp',
} as const;

/** The wall's picture is the whole atlas. */
export const WORKSHOP_WALL = { box: { x: 0, y: 0, w: 1024, h: 1024 }, px: 1024 } as const;
/** Where the floor ends (a share of the eye's distance) and one plank tile's size; props behind `shadowFrom` cast none. */
export const WORKSHOP_FLOOR = { far: { tall: -2.17, wide: -2.17 }, tile: 460, shadowFrom: -1.2 } as const;

const WALL = -2.05;

export const WORKSHOP_TALL: readonly SetProp[] = [
  { prop: 'window', x: -0.62, z: WALL, h: 0.07, lift: 1.9, lit: 1.12 },
  { prop: 'pegboard', x: 0.45, z: WALL, h: 0.085, lift: 1.1 },
  { prop: 'lamp', x: -0.15, z: WALL + 0.3, h: 0.1, lift: 4.6 },
  { prop: 'shelf', x: -0.8, z: -1.6, h: 0.1, extra: true },
  { prop: 'workbench', x: 0.55, z: -1.6, h: 0.062 },
  { prop: 'crates', x: -0.78, z: -0.9, h: 0.075 },
  { prop: 'barrel', x: 0.9, z: -0.75, h: 0.06 },
  { prop: 'tyres', x: 0.78, z: -0.3, h: 0.05, extra: true },
  { prop: 'anvil', x: -0.7, z: -0.3, h: 0.04, extra: true },
  { prop: 'ladder', x: -0.12, z: -1.9, h: 0.14, sway: 0, extra: true },
];

export const WORKSHOP_WIDE: readonly SetProp[] = [
  { prop: 'window', x: 0.12, z: WALL, h: 0.15, lift: 1.7, lit: 1.12 },
  { prop: 'pegboard', x: -0.52, z: WALL, h: 0.17, lift: 0.9 },
  { prop: 'shelf', x: 0.72, z: WALL + 0.1, h: 0.2, lift: 0.25 },
  { prop: 'lamp', x: -0.1, z: WALL + 0.3, h: 0.14, lift: 3.4 },
  { prop: 'workbench', x: -0.68, z: -1.4, h: 0.13 },
  { prop: 'crates', x: 0.86, z: -1.0, h: 0.15 },
  { prop: 'barrel', x: -0.9, z: -0.8, h: 0.13 },
  { prop: 'tyres', x: 0.5, z: -0.5, h: 0.1, extra: true },
  { prop: 'anvil', x: -0.55, z: -0.45, h: 0.08, extra: true },
  { prop: 'ladder', x: 0.38, z: -1.9, h: 0.22, extra: true },
];

/** A garage in cold window light: one shaft from the window, a dusty haze, motes of sawdust. */
export const WORKSHOP_AIR: AirSpec = {
  SUN: {
    colour: [0.85, 0.92, 1],
    glow: { x: 0.15, y: 0.5, size: 0.6, alpha: 0.3, z: -2 },
    beams: [
      { x: 0.05, w: 0.18, z: -0.7, a: 0.7, lean: 0.4 },
      { x: 0.3, w: 0.12, z: -0.5, a: 0.4, lean: 0.36 },
    ],
    alpha: 0.6,
    topShare: 0.7,
  },
  DAPPLE: null,
  MIST: { cards: [{ z: -1.2, h: 0.04, a: 0.3, speed: 0.004 }], colour: [0.9, 0.88, 0.84] },
  FLOATERS: {
    motes: { full: 36, low: 10, size: [3, 6] },
    petals: { full: 0, low: 0, size: [9, 15] },
    moteColour: [1, 0.93, 0.78],
    petalColours: [[0.8, 0.5, 0.3]],
  },
  SCREEN: {
    edge: 0.4,
    shade: [0.1, 0.08, 0.1],
    warm: [1, 0.8, 0.55],
    warmAmount: 0.1,
    coolAmount: 0.16,
    grain: 0.02,
  },
};
