/** The Beach's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  BEACH_HOPPERS,
  BEACH_RIG_KINDS,
  BEACH_RIG_OF_GANG,
} from '../../../r3d/worlds/beach/beach.rigs.data';
import { BEACH_SET } from './beach.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: BEACH_SET,
  rigs: { of: BEACH_RIG_OF_GANG, kinds: BEACH_RIG_KINDS, hoppers: BEACH_HOPPERS },
  // Their faces are on one side only: they keep them to the camera.
  sideways: [
    'gang_be_ball',
    'gang_be_cone',
    'gang_be_brolly',
    'gang_be_towel',
    'gang_be_board',
    'gang_be_chair',
    'gang_be_castle',
    'gang_be_jelly',
    'gang_be_hermit',
  ],
};
