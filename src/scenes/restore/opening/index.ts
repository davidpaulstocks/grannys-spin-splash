/** opening/: the gust (lane 11). The kit calls only `createOpening`; replace the body behind it. */

import type { OpeningPort, RestoreContext } from '../restore.types';
import { Opening } from './Opening';

/** Builds opening/'s port. */
export function createOpening(ctx: RestoreContext): OpeningPort {
  return new Opening(ctx);
}
