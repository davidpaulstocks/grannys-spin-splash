/** How long the cage's burst is held before the world's wrap-up: the end-of-place moment takes over early (it is the celebration), the FREE! screen waited for the whole burst. */

import { winOn } from '../../../systems/btFactors';
import { CAGE } from '../carnival.data';
import { WIN } from './win.data';

export function burstHoldMs(): number {
  return winOn() ? WIN.burstHoldMs : CAGE.burstMs;
}
