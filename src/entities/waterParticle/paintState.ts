/** The water paint now in use, read by everything that draws the player's water. */

import { DEFAULT_PAINT } from './paints.data';

let current = DEFAULT_PAINT;

/** The id of the paint in use. */
export function activePaint(): string {
  return current;
}

/** Sets the paint in use (the scene does this from the save when it opens, and on a pick). */
export function setActivePaint(id: string): void {
  current = id;
}
