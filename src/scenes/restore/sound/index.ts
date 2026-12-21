/** sound/: the band grows with the colour (lane 7). The kit calls only `createSound`. */

import type { RestoreContext, SoundPort } from '../restore.types';
import { RestoreMix } from './restoreMix';

/** Builds sound/'s port. */
export function createSound(ctx: RestoreContext): SoundPort {
  return new RestoreMix(ctx);
}
