/** The Concert's helpers from the save (pure): who helps and how fast they throw. */

import type { SaveData } from '../../types/save';
import { concertHelperCount } from '../show/helpers/helperRules';
import { helperIntervalMs } from './concertEconomy';
import { freedCount, isComplete } from './concertState';

/** Bandleaders freed in places other than `placeId`: each helps here, the Garden on a return included. */
export function rescuedElsewhere(save: SaveData, placeId: string): number {
  return freedCount(save) - (isComplete(save, placeId) ? 1 : 0);
}

/** How many helpers throw now: every freed bandleader, this place's own the moment the third padlock breaks. */
export function helpersNow(save: SaveData): number {
  return concertHelperCount(freedCount(save));
}

/** How many helper spots to prepare in `placeId`: those freed now, plus the one this place's third padlock frees. */
export function helperSpots(save: SaveData, placeId: string): number {
  return concertHelperCount(freedCount(save) + (isComplete(save, placeId) ? 0 : 1));
}

/** The throw interval, ms, at the saved helper level. */
export function helperIntervalFor(save: SaveData): number {
  return helperIntervalMs(save.concertHelperLevel ?? 0);
}
