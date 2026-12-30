/** The touch fix as pure rules (unit-tested): finger-sized hit circles, an angle a thumb can make, a snap that reaches. */

import { featureOn } from '../../../systems/featureSwitch';
import { TOUCHFIX, TOUCHFIX_ON, TOUCHFIX_PARAM } from './touchfix.data';
import { cssPerLogical, fingerNow } from './touchState';

let switchOn: boolean | null = null;
/** The kill switch, read once (the hit radius asks every frame). */
export const touchFixOn = (): boolean => (switchOn ??= featureOn(TOUCHFIX_PARAM, TOUCHFIX_ON));
/** Set by tests. */
export const forceTouchFix = (on: boolean | null): void => {
  switchOn = on;
};

/** The fix applies now: the switch is on and a finger is playing. */
export const fixing = (): boolean => touchFixOn() && fingerNow();

/** `css` CSS px as logical px on this screen. */
export const logicalFor = (css: number, k: number = cssPerLogical()): number => css / Math.max(0.05, k);

/** A creature's hit radius `r` (logical px), widened to a finger's size when a finger plays. */
export function fingerRadius(r: number, k: number = cssPerLogical()): number {
  return Math.max(r, logicalFor(TOUCHFIX.minHitCssPx, k));
}

/** The drag (logical px) that turns a shot to the cone's edge: the finger's reach, never longer than the pull's own full length. */
export function angleReference(fullPx: number, k: number = cssPerLogical()): number {
  return Math.min(fullPx, logicalFor(TOUCHFIX.angleFullCssPx, k));
}

/** The snap's core and release (logical px past a body) for a finger: never under the finger's own size. */
export function fingerSnap(
  s: { core: number; release: number; wmax: number },
  k: number = cssPerLogical(),
): { core: number; release: number; wmax: number } {
  return {
    core: Math.max(s.core, logicalFor(TOUCHFIX.snapCoreCssPx, k)),
    release: Math.max(s.release, logicalFor(TOUCHFIX.snapReleaseCssPx, k)),
    wmax: s.wmax,
  };
}

/** How near the landing a creature must be (px past its body) to be the target, for a finger. */
export const fingerPad = (pad: number, k: number = cssPerLogical()): number =>
  Math.max(pad, logicalFor(TOUCHFIX.padCssPx, k));
