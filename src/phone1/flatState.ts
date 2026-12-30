/** Whether this session is in the very cheap "flat" picture (a phone too slow for even the plain 2D): kept for the page, read where a layer can be left out. */

import { tierNow } from '../r3d/quality/tierNow';
import { phone1On } from './phone1';

let tripped = false;

/** The game loop's watch found a crawl: from here on the cheapest picture. */
export function tripFlat(): void {
  tripped = true;
}

/** True when the session draws the cheapest picture: the watch tripped, or the quality ladder is at flat. Always false with phone1 off. */
export function flatLite(): boolean {
  return phone1On() && (tripped || tierNow() === 'flat');
}

/** Tests only. */
export function resetFlat(): void {
  tripped = false;
}
