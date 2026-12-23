/**
 * Where the climax's music meets the screens (pure but for the arm it reads): how long after the cage
 * bursts the closing chord should land (as the tally ends: the end-of-place moment's, or the old FREE!
 * screen's), and who answers the roll-call (the album's singers in journey order, then the new one).
 */

import { winOn } from '../../../systems/btFactors';
import { CAGE } from '../carnival.data';
import { FREED } from '../freed/freedRules';
import { freedIndices, type AlbumSave } from '../win/album';
import { WIN } from '../win/win.data';
import { rollCallOrder } from './climaxRules';
import { journeyIndexOf, placeAt } from './singers';

/** Ms from the cage's burst to the closing chord: the wrap-up's tally ends there (the burst is held first). */
export function cadenceMsFor(winMoment: boolean): number {
  return winMoment ? WIN.burstHoldMs + WIN.tallyToMs : CAGE.burstMs + FREED.tallyToMs;
}

/** The same, for the wrap-up this build plays. */
export function cadenceAfterBurstMs(): number {
  return cadenceMsFor(winOn());
}

/** The roll-call for a win at `placeId`: the singers freed before it, in journey order, then its own. */
export function rollCallPlaces(save: AlbumSave, placeId: string): string[] {
  const index = journeyIndexOf(placeId);
  const freed = [...freedIndices(save)];
  const order = index < 0 ? freed.sort((a, b) => a - b) : rollCallOrder(freed, index);
  return order.map(placeAt).filter((p): p is string => p !== null);
}
