/** Six open-air worlds' still models in one table, so that `cast.data.ts` has room for a row a world. */

import { STADIUM_CREATURES } from './cast.stadium.data';
import { CRICKET_CREATURES } from './cast.cricket.data';
import { SALOON_CREATURES } from './cast.saloon.data';
import { DESERT_CREATURES } from './cast.desert.data';
import { JUNGLE_CREATURES } from './cast.jungle.data';
import { DINO_CREATURES } from './cast.dino.data';

export const OUTDOOR_CREATURES = {
  ...STADIUM_CREATURES,
  ...CRICKET_CREATURES,
  ...SALOON_CREATURES,
  ...DESERT_CREATURES,
  ...JUNGLE_CREATURES,
  ...DINO_CREATURES,
};
