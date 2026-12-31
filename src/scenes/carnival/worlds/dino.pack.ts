/** Dinosaur Valley's pack (`packLoaders.ts`): its gang and their skeletons. */

import { DINO_HOPPERS, DINO_RIG_KINDS, DINO_RIG_OF_GANG } from '../../../r3d/worlds/dino/dino.rigs.data';
import { DINO_SET } from './dino.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: DINO_SET,
  rigs: { of: DINO_RIG_OF_GANG, kinds: DINO_RIG_KINDS, hoppers: DINO_HOPPERS },
  // Their faces are on one side only: they keep them to the camera.
  sideways: ['gang_di_egg', 'gang_di_ammo', 'gang_di_skull', 'gang_di_fern', 'gang_di_lava', 'gang_di_trike', 'gang_di_long'],
};
