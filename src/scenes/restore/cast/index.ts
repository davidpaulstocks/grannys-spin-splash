/** cast/: musicians you colour in (lane 3). The kit calls only `createCast`. */

import type { CastPort, RestoreContext } from '../restore.types';
import { Cast } from './Cast';

/** Builds cast/'s port. */
export function createCast(ctx: RestoreContext): CastPort {
  return new Cast(ctx);
}
