/** script/: one thing at a time (lane 4). The kit calls only `createScript`; replace the body behind it. */

import type { RestoreContext, ScriptPort } from '../restore.types';
import { ScriptStub } from './ScriptStub';

/** Builds script/'s port. */
export function createScript(ctx: RestoreContext): ScriptPort {
  return new ScriptStub(ctx);
}
