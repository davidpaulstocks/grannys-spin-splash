/** The Train's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  TRAIN_HOPPERS,
  TRAIN_RIG_KINDS,
  TRAIN_RIG_OF_GANG,
} from '../../../r3d/worlds/train/train.rigs.data';
import { TRAIN_SET } from './train.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: TRAIN_SET,
  rigs: { of: TRAIN_RIG_OF_GANG, kinds: TRAIN_RIG_KINDS, hoppers: TRAIN_HOPPERS },
  // Their faces are on one flat side: they never turn it away.
  sideways: ['gang_tr_ticket', 'gang_tr_buffer', 'gang_tr_lamp'],
};
