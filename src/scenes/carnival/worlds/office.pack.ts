/** The Office's pack (`packLoaders.ts`): its gang and their skeletons. */

import {
  OFFICE_HOPPERS,
  OFFICE_RIG_KINDS,
  OFFICE_RIG_OF_GANG,
} from '../../../r3d/worlds/office/office.rigs.data';
import { OFFICE_SET } from './office.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: OFFICE_SET,
  rigs: { of: OFFICE_RIG_OF_GANG, kinds: OFFICE_RIG_KINDS, hoppers: OFFICE_HOPPERS },
};
