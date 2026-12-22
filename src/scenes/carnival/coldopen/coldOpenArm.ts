/** Whether the cold open is on: the Breakthrough factor `open` (systems/btFactors.ts); the carnival link has it on unless `?arm=open:off`. */

import { btOn } from '../../../systems/btFactors';

export function coldOpenOn(): boolean {
  return btOn('open');
}
