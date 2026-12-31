/** Every place's pack is in before a unit test runs, as each is in the game once its place is played (`src/scenes/carnival/worlds/worldPacks.ts`); a test of the loading itself starts from fresh modules (`vi.resetModules`). */

import { PACKS } from '../../src/scenes/carnival/worlds/packLoaders';
import { loadPack } from '../../src/scenes/carnival/worlds/worldPacks';

await Promise.all(Object.keys(PACKS).map(loadPack));
