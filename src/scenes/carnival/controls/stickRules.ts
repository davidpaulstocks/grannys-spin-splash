/** Pure rules of the aim stick: where the knob's push puts the crosshair (no Phaser, unit-tested). */

import { CTL } from './controls.data';
import type { Pt } from './slingRules';

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** The place a push asks for: measured from where the touch began; inside the dead zone it stays there. */
export function stickTarget(base: Pt, push: Pt, box: Box): Pt {
  const live = Math.hypot(push.x, push.y) > CTL.stickDead;
  if (!live) return { x: base.x, y: base.y };
  return {
    x: Math.min(
      box.right,
      Math.max(box.left, base.x + push.x * (box.right - box.left) * CTL.stickRange),
    ),
    y: Math.min(
      box.bottom,
      Math.max(box.top, base.y + push.y * (box.bottom - box.top) * CTL.stickRange),
    ),
  };
}

/** One eased step of the crosshair toward `want`; `dtS` in seconds. */
export function easeStep(cur: Pt, want: Pt, dtS: number): Pt {
  const k = 1 - Math.exp(-CTL.stickEase * dtS);
  return { x: cur.x + (want.x - cur.x) * k, y: cur.y + (want.y - cur.y) * k };
}
