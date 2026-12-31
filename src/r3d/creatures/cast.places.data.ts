/** The later worlds' own creatures, joined (one import in `cast.data.ts`; a new world adds its row here). */

import { STADIUM_CREATURES } from './cast.stadium.data';
import { CRICKET_CREATURES } from './cast.cricket.data';
import { SALOON_CREATURES } from './cast.saloon.data';
import { DESERT_CREATURES } from './cast.desert.data';
import { JUNGLE_CREATURES } from './cast.jungle.data';
import { DINO_CREATURES } from './cast.dino.data';
import { BEACH_CREATURES } from './cast.beach.data';
import { SPEEDBOAT_CREATURES } from './cast.speedboat.data';
import { SEA_CREATURES } from './cast.sea.data';
import { CASTLE_CREATURES } from './cast.castle.data';
import { SPACE_CREATURES } from './cast.space.data';
import { SHIP_CREATURES } from './cast.ship.data';
import { MOUNTAINS_CREATURES } from './cast.mountains.data';
import { ANTARCTICA_CREATURES } from './cast.antarctica.data';
import { HAUNTED_CREATURES } from './cast.haunted.data';

export const PLACES_CREATURES = {
  ...STADIUM_CREATURES,
  ...CRICKET_CREATURES,
  ...SALOON_CREATURES,
  ...DESERT_CREATURES,
  ...JUNGLE_CREATURES,
  ...DINO_CREATURES,
  ...BEACH_CREATURES,
  ...SPEEDBOAT_CREATURES,
  ...SEA_CREATURES,
  ...CASTLE_CREATURES,
  ...SPACE_CREATURES,
  ...SHIP_CREATURES,
  ...MOUNTAINS_CREATURES,
  ...ANTARCTICA_CREATURES,
  ...HAUNTED_CREATURES,
};
