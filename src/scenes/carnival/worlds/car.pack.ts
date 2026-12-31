/** The Car's pack (`packLoaders.ts`): its gang and their skeletons. */

import { CAR_HOPPERS, CAR_RIG_KINDS, CAR_RIG_OF_GANG } from '../../../r3d/worlds/car/car.rigs.data';
import { CAR_SET } from './car.gang';
import type { WorldPack } from './worldPack.types';

export const PACK: WorldPack = {
  gang: CAR_SET,
  rigs: { of: CAR_RIG_OF_GANG, kinds: CAR_RIG_KINDS, hoppers: CAR_HOPPERS },
  // Their faces are on one flat side.
  sideways: ['gang_car_sat', 'gang_car_crisps', 'gang_car_map'],
};
