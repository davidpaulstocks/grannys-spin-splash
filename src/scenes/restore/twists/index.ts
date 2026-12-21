/** twists/: creatures, Dry-lings and the boss (lane 12). The kit calls only `createTwists`; replace the body behind it. */

import type { RestoreContext, TwistsPort } from '../restore.types';
import { TwistsStub } from './TwistsStub';

/** Builds twists/'s port. */
export function createTwists(_ctx: RestoreContext): TwistsPort {
  return new TwistsStub();
}
