/** script/: one thing at a time (lane 4). The kit calls only `createScript`. */

import type { RestoreContext, ScriptPort } from '../restore.types';
import { StageDirector } from './StageDirector';

/** Builds script/'s port. */
export function createScript(ctx: RestoreContext): ScriptPort {
  return new StageDirector(ctx);
}
