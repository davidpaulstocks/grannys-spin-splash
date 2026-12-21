/** calm/: the budget and the feel (lane 13). The kit calls only `createCalm`. */

import type { CalmPort, RestoreContext } from '../restore.types';
import { Calm } from './Calm';

/** Builds calm/'s port. */
export function createCalm(ctx: RestoreContext): CalmPort {
  return new Calm(ctx);
}
