/**
 * The Workshop's stage kit: a plank back wall and floor drawn by code (`tools/r3d/props/pack_workshop.py`), and Blender-modelled props
 * (pegboard, shelf, workbench, crates, barrel, tyres, anvil, gears, lamp, ladder, window...) hung on the wall or stood on the floor.
 * No flats, no grass, no sky: the wall is the back of the room. Hand-made (docs/R3D_ASSET_LOG.md).
 */

import type { PropPlace, StageKit } from './stageKit';
import { WORKSHOP_BOXES, WORKSHOP_PROPS_SIZE } from './workshopAtlas.data';

/** The kill switch: false and the Workshop plays on its painted backdrop as before. */
export const WORKSHOP_STAGE_ON = true;

const WALL = -2.05;

const TALL: readonly PropPlace[] = [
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

const WIDE: readonly PropPlace[] = [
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

export const WORKSHOP_KIT: StageKit = {
  id: 'workshop',
  art: {
    model: null,
    atlas: 'r3d/diorama/workshop_atlas.webp',
    grass: 'r3d/diorama/workshop_floor.webp',
    props: 'r3d/diorama/workshop_props.webp',
  },
  atlasPx: 1024,
  skyBox: { x: 0, y: 0, w: 1024, h: 1024 },
  propBoxes: WORKSHOP_BOXES,
  propsSize: WORKSHOP_PROPS_SIZE,
  propsTall: TALL,
  propsWide: WIDE,
  flatProps: [],
  floorFar: { tall: WALL - 0.12, wide: WALL - 0.12 },
  tile: 460,
  shadowFrom: -1.2,
  clear: 0x4a3a34,
  flats: false,
  ground: false,
  air: false,
  blades: false,
  leaves: false,
  cover: false,
  life: false,
  stills: null,
};
