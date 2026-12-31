/** The Speedboat's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  SPEEDBOAT_HOPPERS,
  SPEEDBOAT_RIG_KINDS,
  SPEEDBOAT_RIG_OF_GANG,
} from '../../../r3d/worlds/speedboat/speedboat.rigs.data';
import { SPEEDBOAT_SET } from './speedboat.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: SPEEDBOAT_SET,
  rigs: { of: SPEEDBOAT_RIG_OF_GANG, kinds: SPEEDBOAT_RIG_KINDS, hoppers: SPEEDBOAT_HOPPERS },
  // Their faces are on one side only: they keep them to the camera.
  sideways: [
    'gang_sb_can',
    'gang_sb_ring',
    'gang_sb_fish',
    'gang_sb_dolph',
    'gang_sb_jet',
    'gang_sb_buoy',
    'gang_sb_horn',
    'gang_sb_anchor',
    'gang_sb_wave',
  ],
};
