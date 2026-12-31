/** The one-line hooks of the touch fix: each answers "as before" unless a finger is playing and the switch is on. */

import { angleReference, fingerPad, fingerRadius, fingerSnap, fixing } from './touchfixRules';
import type { PullLimits } from '../controls/pullMap';
import { TOUCHFIX } from './touchfix.data';
import { easyAimOn } from '../easyaim/easyRules';

/** A creature's hit radius, widened to a finger's size. */
export const fingerWiden = (r: number): number => (fixing() ? fingerRadius(r) : r);

/** The pull limits with a finger's shorter sideways reach for the angle. */
export function withFingerAngle(l: PullLimits, touch: boolean): PullLimits {
  return touch && fixing()
    ? {
        ...l,
        angleFullPx: angleReference(l.fullPx),
        sideWeight: TOUCHFIX.sideWeight,
        easy: easyAimOn(),
      }
    : l;
}

/** A snap's shape for a finger. */
export const snapFor = (s: { core: number; release: number; wmax: number }): typeof s =>
  fixing() ? fingerSnap(s) : s;

/** How near the landing a creature must be to be the target. */
export const padFor = (pad: number): number => (fixing() ? fingerPad(pad) : pad);

/** How far above the play line the lightest pull lands: for a finger it may land below it, so a creature near Granny can be reached. */
export function fingerNearAbove(plain: number): number {
  return fixing() ? Math.min(plain, TOUCHFIX.nearAbovePx) : plain;
}
