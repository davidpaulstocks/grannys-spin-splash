/** The Haunted House's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  HAUNTED_HOPPERS,
  HAUNTED_RIG_KINDS,
  HAUNTED_RIG_OF_GANG,
} from '../../../r3d/worlds/haunted/haunted.rigs.data';
import { HAUNTED_SET } from './haunted.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: HAUNTED_SET,
  rigs: { of: HAUNTED_RIG_OF_GANG, kinds: HAUNTED_RIG_KINDS, hoppers: HAUNTED_HOPPERS },
  // Their faces are on one side only (the cat alone reads from her side): they keep them to the camera.
  sideways: [
    'gang_ha_sheet',
    'gang_ha_pump',
    'gang_ha_bat',
    'gang_ha_spider',
    'gang_ha_hand',
    'gang_ha_tea',
    'gang_ha_candle',
    'gang_ha_coat',
    'gang_ha_house',
  ],
};
