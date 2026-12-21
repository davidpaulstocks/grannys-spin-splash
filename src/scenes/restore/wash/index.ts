/** wash/: the colour that stays (lane 1). The kit calls only `createWash`; replace the body behind it. */

import type { RestoreContext, WashPort } from '../restore.types';
import { WashStub } from './WashStub';

/** Builds wash/'s port. */
export function createWash(ctx: RestoreContext): WashPort {
  return new WashStub(ctx);
}
