/** Whether the fuse factor is on: the Breakthrough factor `fuse` (systems/btFactors.ts); the carnival link has it on unless `?arm=fuse:off`. */

import { btOn } from '../../../systems/btFactors';

/** The fuse arm for this page. */
export function fuseArmOn(): boolean {
  return btOn('fuse');
}
