/** The Bowling Alley's pack (`packLoaders.ts`): its gang and their skeletons. */

import { BOWL_RIG_KINDS, BOWL_RIG_OF_GANG } from '../../../r3d/worlds/bowling/bowlingRigs.data';
import { BOWLING_SET } from './bowling.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: BOWLING_SET,
  rigs: { of: BOWL_RIG_OF_GANG, kinds: BOWL_RIG_KINDS },
};
