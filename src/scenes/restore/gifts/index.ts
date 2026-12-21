/** gifts/: blasters and the brush (lane 9). The kit calls only `createGifts`. */

import type { GiftsPort, RestoreContext } from '../restore.types';
import { Gifts } from './Gifts';

/** Builds gifts/'s port. */
export function createGifts(ctx: RestoreContext): GiftsPort {
  return new Gifts(ctx);
}
