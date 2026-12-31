/** The Jungle's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  JUNGLE_HOPPERS,
  JUNGLE_RIG_KINDS,
  JUNGLE_RIG_OF_GANG,
} from '../../../r3d/worlds/jungle/jungle.rigs.data';
import { JUNGLE_SET } from './jungle.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: JUNGLE_SET,
  rigs: { of: JUNGLE_RIG_OF_GANG, kinds: JUNGLE_RIG_KINDS, hoppers: JUNGLE_HOPPERS },
  // Their faces are on one side only (carved, or on the front of a fruit, a hood, a shell): they keep them to the camera.
  sideways: [
    'gang_ju_nana',
    'gang_ju_fruit',
    'gang_ju_snake',
    'gang_ju_beetle',
    'gang_ju_mask',
    'gang_ju_curtain',
  ],
};
