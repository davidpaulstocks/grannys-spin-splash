/** The Desert's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  DESERT_HOPPERS,
  DESERT_RIG_KINDS,
  DESERT_RIG_OF_GANG,
} from '../../../r3d/worlds/desert/desert.rigs.data';
import { DESERT_SET } from './desert.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: DESERT_SET,
  rigs: { of: DESERT_RIG_OF_GANG, kinds: DESERT_RIG_KINDS, hoppers: DESERT_HOPPERS },
  // Their faces are on one side only (flat, or round the front of a drum): they keep them to the camera.
  sideways: ['gang_de_melon', 'gang_de_tomb', 'gang_de_pyramid', 'gang_de_rug', 'gang_de_mummy', 'gang_de_scarab'],
};
