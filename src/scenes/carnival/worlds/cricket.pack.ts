/** The Cricket Pitch's pack (`packLoaders.ts`): the Sticky Wickets and their skeletons. */

import {
  CRICKET_HOPPERS,
  CRICKET_RIG_KINDS,
  CRICKET_RIG_OF_GANG,
} from '../../../r3d/worlds/cricket/cricketRigs.data';
import { CRICKET_GANG } from './cricket.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: CRICKET_GANG,
  rigs: { of: CRICKET_RIG_OF_GANG, kinds: CRICKET_RIG_KINDS, hoppers: CRICKET_HOPPERS },
  sideways: ['gang_cr_stumps', 'gang_cr_glove', 'gang_cr_coat', 'gang_cr_bat', 'gang_cr_roller', 'gang_cr_urn'],
};
