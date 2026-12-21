/** guide/: one glow, one hand (lane 6). The kit calls only `createGuide`; replace the body behind it. */

import type { GuidePort, RestoreContext } from '../restore.types';
import { GuideStub } from './GuideStub';

/** Builds guide/'s port. */
export function createGuide(ctx: RestoreContext): GuidePort {
  return new GuideStub(ctx);
}
