/** Antarctica's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  ANTARCTICA_HOPPERS,
  ANTARCTICA_RIG_KINDS,
  ANTARCTICA_RIG_OF_GANG,
} from '../../../r3d/worlds/antarctica/antarctica.rigs.data';
import { ANTARCTICA_SET } from './antarctica.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: ANTARCTICA_SET,
  rigs: {
    of: ANTARCTICA_RIG_OF_GANG,
    kinds: ANTARCTICA_RIG_KINDS,
    hoppers: ANTARCTICA_HOPPERS,
  },
  // Their faces are on one side only: they keep them to the camera.
  sideways: ANTARCTICA_SET.members.map((m) => m.id),
};
