/** The band on the wall leaves the stage for the villain (the calm before the boss): each singer slips off by its nearer side, so his shadow looms over an empty stage and nobody is left standing about when he lands. */

import { view } from '../../../utils/view';
import type { TargetField } from '../TargetField';

/** How fast a singer slips away, px a second (off a phone's stage in a third of a second, a desktop's in under one). */
const SLIP_OFF_PX_S = 760;

export function sendBandOff(field: TargetField): void {
  for (const t of field.list) {
    if (t.def.kind !== 'singer' || t.m.leaving) continue;
    t.m.leaving = true;
    t.m.vx = (t.x > view.centreX ? 1 : -1) * SLIP_OFF_PX_S;
    t.m.vy = 0;
  }
}
