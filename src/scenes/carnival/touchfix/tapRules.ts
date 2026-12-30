/** Where a finger's tap lands (pure, unit-tested): lifted off the thumb's contact point, then drawn onto the nearest creature within a finger's reach. */

import { gapTo, type AimEntry } from '../controls/aimRules';
import { TOUCHFIX } from './touchfix.data';
import { cssPerLogical } from './touchState';
import { logicalFor } from './touchfixRules';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** The spot a tap at `touch` means: lifted by the thumb's offset, and the led position of the nearest creature within the finger's pad (else the spot). */
export function tapSpot(touch: Pt, entries: readonly AimEntry[], k: number = cssPerLogical()): Pt {
  const spot = { x: touch.x, y: touch.y - logicalFor(TOUCHFIX.tapLiftCssPx, k) };
  const pad = logicalFor(TOUCHFIX.tapPadCssPx, k);
  let best: AimEntry | null = null;
  let bestGap = Infinity;
  for (const e of entries) {
    if (e.t.fixed) continue;
    const gap = gapTo(e, spot.x, spot.y);
    if (gap <= pad && gap - (e.t.prize ? 1000 : 0) < bestGap) {
      bestGap = gap - (e.t.prize ? 1000 : 0);
      best = e;
    }
  }
  return best ? { x: best.t.x, y: best.t.y } : spot;
}
