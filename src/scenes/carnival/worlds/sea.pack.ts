/** The pack of Under the Sea (`packLoaders.ts`): its gang and their skeletons. */

import { SEA_HOPPERS, SEA_RIG_KINDS, SEA_RIG_OF_GANG } from '../../../r3d/worlds/sea/sea.rigs.data';
import { SEA_SET } from './sea.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: SEA_SET,
  rigs: { of: SEA_RIG_OF_GANG, kinds: SEA_RIG_KINDS, hoppers: SEA_HOPPERS },
  // Their faces are on one side only: they keep them to the camera.
  sideways: [
    'gang_se_urchin',
    'gang_se_star',
    'gang_se_jelly',
    'gang_se_clown',
    'gang_se_octo',
    'gang_se_sword',
    'gang_se_puffer',
    'gang_se_horse',
    'gang_se_turtle',
    'gang_se_clam',
  ],
};
