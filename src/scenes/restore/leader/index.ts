/** leader/: the bandleader's arc (lane 5). The kit calls only `createLeader`. */

import type { LeaderPort, RestoreContext } from '../restore.types';
import { LeaderArc } from './LeaderArc';

/** Builds leader/'s port. */
export function createLeader(ctx: RestoreContext): LeaderPort {
  return new LeaderArc(ctx);
}
