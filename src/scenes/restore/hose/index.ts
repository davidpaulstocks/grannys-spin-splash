/** hose/: point and it sprays (lane 2). The kit calls only `createHose`; replace the body behind it. */

import type { HosePort, RestoreContext } from '../restore.types';
import { HoseStub } from './HoseStub';

/** Builds hose/'s port. */
export function createHose(ctx: RestoreContext): HosePort {
  return new HoseStub(ctx);
}
