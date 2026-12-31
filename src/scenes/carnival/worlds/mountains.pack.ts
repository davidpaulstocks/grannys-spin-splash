/** The Mountains' pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  MOUNTAINS_HOPPERS,
  MOUNTAINS_RIG_KINDS,
  MOUNTAINS_RIG_OF_GANG,
} from '../../../r3d/worlds/mountains/mountains.rigs.data';
import { MOUNTAINS_SET } from './mountains.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: MOUNTAINS_SET,
  rigs: { of: MOUNTAINS_RIG_OF_GANG, kinds: MOUNTAINS_RIG_KINDS, hoppers: MOUNTAINS_HOPPERS },
  // Their faces are on one side only: they keep them to the camera.
  sideways: [
    'gang_mt_cheese',
    'gang_mt_boot',
    'gang_mt_glider',
    'gang_mt_goat',
    'gang_mt_clock',
    'gang_mt_horn',
    'gang_mt_bernard',
    'gang_mt_peak',
    // The rain cloud's face is on one side too.
    'sp_mountains_star',
  ],
};
