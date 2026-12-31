/** The Pirate Ship's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  SHIP_HOPPERS,
  SHIP_RIG_KINDS,
  SHIP_RIG_OF_GANG,
} from '../../../r3d/worlds/ship/ship.rigs.data';
import { SHIP_SET } from './ship.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: SHIP_SET,
  rigs: { of: SHIP_RIG_OF_GANG, kinds: SHIP_RIG_KINDS, hoppers: SHIP_HOPPERS },
  // Their faces are on one side only: they keep them to the camera.
  sideways: [
    'gang_sh_ball',
    'gang_sh_flag',
    'gang_sh_sail',
    'gang_sh_barrel',
    'gang_sh_crab',
    'gang_sh_wheel',
    'gang_sh_net',
    'gang_sh_kraken',
    'gang_sh_chest',
  ],
};
