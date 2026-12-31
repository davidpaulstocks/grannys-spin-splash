/** The Castle's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  CASTLE_HOPPERS,
  CASTLE_RIG_KINDS,
  CASTLE_RIG_OF_GANG,
} from '../../../r3d/worlds/castle/castle.rigs.data';
import { CASTLE_SET } from './castle.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: CASTLE_SET,
  rigs: { of: CASTLE_RIG_OF_GANG, kinds: CASTLE_RIG_KINDS, hoppers: CASTLE_HOPPERS },
  // Their faces are on one side only: they keep them to the camera.
  sideways: [
    'gang_cs_helm',
    'gang_cs_goblet',
    'gang_cs_candle',
    'gang_cs_book',
    'gang_cs_jester',
    'gang_cs_dragon',
    'gang_cs_gargoyle',
    'gang_cs_gate',
  ],
};
