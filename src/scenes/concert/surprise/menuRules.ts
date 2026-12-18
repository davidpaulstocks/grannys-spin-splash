/** Who gets to see the game's menus (Poki research S4; pure, unit-tested). */

import type { SaveData } from '../../../types/save';
import { freedCount } from '../concertState';

/** Bandleaders freed before the map, the pickers and Home are offered. */
export const MENUS_AFTER_FREED = 1;

/** True once the player has freed a bandleader: until then the pause screen offers resume only. */
export function menusOpen(save: SaveData): boolean {
  return freedCount(save) >= MENUS_AFTER_FREED;
}
