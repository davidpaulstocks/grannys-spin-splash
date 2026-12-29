/** The flash at the hand of anything that throws a bomb at Granny: a red ring and a puff where it leaves, so the throw is seen before the bomb is. */

import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';

export function throwTell(fx: CarnivalFx, x: number, y: number): void {
  fx.ring(x, y, 1.6, COLOUR.danger);
  fx.splash(x, y, 6, 1, COLOUR.danger);
}
