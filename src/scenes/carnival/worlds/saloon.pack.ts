/** The Wild West's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  SALOON_HOPPERS,
  SALOON_RIG_KINDS,
  SALOON_RIG_OF_GANG,
} from '../../../r3d/worlds/saloon/saloon.rigs.data';
import { SALOON_SET } from './saloon.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: SALOON_SET,
  rigs: { of: SALOON_RIG_OF_GANG, kinds: SALOON_RIG_KINDS, hoppers: SALOON_HOPPERS },
  // Their faces are on one side only (flat, or round the front of a drum): they keep them to the camera.
  sideways: ['gang_sa_star', 'gang_sa_doors', 'gang_sa_can', 'gang_sa_tumble', 'gang_sa_cactus'],
};
