/** sound/: the band grows with the colour (lane 7). The kit calls only `createSound`; replace the body behind it. */

import type { RestoreContext, SoundPort } from '../restore.types';
import { SoundStub } from './SoundStub';

/** Builds sound/'s port. */
export function createSound(ctx: RestoreContext): SoundPort {
  return new SoundStub(ctx);
}
