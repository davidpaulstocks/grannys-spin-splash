/** The Football Stadium's pack (`packLoaders.ts`): Referee Red-Card's Crew and their skeletons. */

import {
  STADIUM_HOPPERS,
  STADIUM_RIG_KINDS,
  STADIUM_RIG_OF_GANG,
} from '../../../r3d/worlds/stadium/stadiumRigs.data';
import { STADIUM_GANG } from './stadium.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: STADIUM_GANG,
  rigs: { of: STADIUM_RIG_OF_GANG, kinds: STADIUM_RIG_KINDS, hoppers: STADIUM_HOPPERS },
  sideways: ['gang_st_flag', 'gang_st_whistle', 'gang_st_drum', 'gang_st_keeper', 'gang_st_hand', 'gang_st_scarf'],
};
