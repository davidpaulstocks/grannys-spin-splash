/** twists/: creatures, Dry-lings and the boss (lane 12). The kit calls only `createTwists`. */

import type { RestoreContext, TwistsPort } from '../restore.types';
import { Twists } from './Twists';

/** Builds twists/'s port. */
export function createTwists(ctx: RestoreContext): TwistsPort {
  return new Twists(ctx);
}
