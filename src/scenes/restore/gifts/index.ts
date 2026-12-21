/** gifts/: blasters and the brush (lane 9). The kit calls only `createGifts`; replace the body behind it. */

import type { GiftsPort, RestoreContext } from '../restore.types';
import { GiftsStub } from './GiftsStub';

/** Builds gifts/'s port. */
export function createGifts(ctx: RestoreContext): GiftsPort {
  return new GiftsStub(ctx);
}
