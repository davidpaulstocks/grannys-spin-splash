/** calm/: the budget and the feel (lane 13). The kit calls only `createCalm`; replace the body behind it. */

import type { CalmPort, RestoreContext } from '../restore.types';
import { CalmStub } from './CalmStub';

/** Builds calm/'s port. */
export function createCalm(ctx: RestoreContext): CalmPort {
  return new CalmStub(ctx);
}
