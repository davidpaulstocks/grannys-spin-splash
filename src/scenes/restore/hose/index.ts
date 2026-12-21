/** hose/: point and it sprays (lane 2). The kit calls only `createHose`. */

import type { HosePort, RestoreContext } from '../restore.types';
import { HoseControl } from './HoseControl';

/** Builds hose/'s port. */
export function createHose(ctx: RestoreContext): HosePort {
  return new HoseControl(ctx);
}
