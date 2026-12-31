/** The wheel's one entry for the game flow: the next world after `placeId`, chosen once and kept in the save. Calling it also marks `placeId` as the world being played (once), which uses up the choice that named it. */

import { saveManager } from '../../../systems/SaveManager';
import { nextWorldFor, started } from './wheelState';

export function wheelNextWorld(placeId: string): string {
  const save = saveManager.load();
  if (save.wheelCurrent !== placeId) saveManager.save(started(save, placeId));
  return nextWorldFor(placeId);
}
