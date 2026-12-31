/** The Space Station's pack (`packLoaders.ts`): its gang and their skeletons. */

import { SPACE_HOPPERS, SPACE_RIG_KINDS, SPACE_RIG_OF_GANG } from '../../../r3d/worlds/space/space.rigs.data';
import { SPACE_SET } from './space.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: SPACE_SET,
  rigs: { of: SPACE_RIG_OF_GANG, kinds: SPACE_RIG_KINDS, hoppers: SPACE_HOPPERS },
  // Their faces are on one side only: they keep them to the camera.
  sideways: [
    'gang_sp_blob',
    'gang_sp_star',
    'gang_sp_robot',
    'gang_sp_ufo',
    'gang_sp_suit',
    'gang_sp_sat',
    'gang_sp_meteor',
    'gang_sp_planet',
  ],
};
