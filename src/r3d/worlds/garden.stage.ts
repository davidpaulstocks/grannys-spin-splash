/** The Garden's stage kit: the diorama's own constants, gathered (nothing here is new). */

import { ART, ATLAS_PX, FLOOR, SKY_BOX, STILLS } from '../diorama/diorama.data';
import { PROP_ART, PROPS_TALL, PROPS_WIDE } from '../diorama/props.data';
import { PROP_BOXES, PROPS_SIZE } from '../diorama/propsAtlas.data';
import type { StageKit } from './stageKit';

export const GARDEN_KIT: StageKit = {
  id: 'garden',
  art: { ...ART, props: PROP_ART },
  atlasPx: ATLAS_PX,
  skyBox: SKY_BOX,
  propBoxes: PROP_BOXES,
  propsSize: PROPS_SIZE,
  propsTall: PROPS_TALL,
  propsWide: PROPS_WIDE,
  flatProps: ['stones'],
  floorFar: null,
  tile: FLOOR.tile,
  shadowFrom: null,
  clear: 0xbfe6f5,
  flats: true,
  ground: true,
  air: true,
  blades: true,
  leaves: true,
  cover: true,
  life: true,
  stills: STILLS,
};
