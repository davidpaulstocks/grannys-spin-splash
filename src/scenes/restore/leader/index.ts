/** leader/: the bandleader's arc (lane 5). The kit calls only `createLeader`; replace the body behind it. */

import type { LeaderPort, RestoreContext } from '../restore.types';
import { LeaderStub } from './LeaderStub';

/** Builds leader/'s port. */
export function createLeader(ctx: RestoreContext): LeaderPort {
  return new LeaderStub(ctx);
}
