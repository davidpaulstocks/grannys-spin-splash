/** The Disco's pack (`packLoaders.ts`): its gang and their skeletons. */

import { DISCO_RIG_KINDS, DISCO_RIG_OF } from '../../../r3d/rigged/rigs.disco.data';
import { DISCO_SET } from './disco/gang.disco.data';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: DISCO_SET,
  rigs: { of: DISCO_RIG_OF, kinds: DISCO_RIG_KINDS, hoppers: ['d_lava'] },
};
