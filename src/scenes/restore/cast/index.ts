/** cast/: musicians you colour in (lane 3). The kit calls only `createCast`; replace the body behind it. */

import type { CastPort, RestoreContext } from '../restore.types';
import { CastStub } from './CastStub';

/** Builds cast/'s port. */
export function createCast(ctx: RestoreContext): CastPort {
  return new CastStub(ctx);
}
