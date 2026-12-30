/** The mouse fix as pure rules (unit-tested): the gate, who a bomb follows, who a miss still catches, and how bare the cursor's marks are. */

import { featureOn } from '../../../systems/featureSwitch';
import { fingerNow } from '../touchfix/touchState';
import { MOUSEFIX, MOUSEFIX_ON, MOUSEFIX_PARAM } from './mousefix.data';

let switchOn: boolean | null = null;
/** The kill switch, read once. */
export const mouseFixOn = (): boolean => (switchOn ??= featureOn(MOUSEFIX_PARAM, MOUSEFIX_ON));
/** Set by tests. */
export const forceMouseFix = (on: boolean | null): void => {
  switchOn = on;
};

/** The fix applies now: the switch is on and a mouse (no finger) is the pointer. */
export const mouseFixing = (): boolean => mouseFixOn() && !fingerNow();

interface Body {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** The creature a bomb aimed at `spot` follows: the one whose body (now, or when it arrives) is nearest the spot, within `pad` px past its edge. */
export function aimedFollow<T extends Body>(
  spot: { x: number; y: number },
  secs: number,
  things: readonly T[],
  foresee: (h: T, s: number) => { x: number; y: number },
  pad: number = MOUSEFIX.chasePadPx,
): number | null {
  let best: number | null = null;
  let least = pad;
  for (const h of things) {
    const then = foresee(h, secs);
    const off =
      Math.min(
        Math.hypot(then.x - spot.x, then.y - spot.y),
        Math.hypot(h.x - spot.x, h.y - spot.y),
      ) - h.r;
    if (off < least) {
      least = off;
      best = h.id;
    }
  }
  return best;
}

/** The creature a bomb that came down at `at` is caught by: the nearest within `catchPx` px of its edge (twice that for the one it chased). */
export function edgeCatch(
  at: { x: number; y: number },
  things: readonly Body[],
  chasedId: number | null,
  pad: number = MOUSEFIX.catchPx,
): number | null {
  let best: number | null = null;
  let least = Infinity;
  for (const h of things) {
    const gap = Math.hypot(h.x - at.x, h.y - at.y) - h.r;
    const reach = h.id === chasedId ? pad * MOUSEFIX.catchChasedMul : pad;
    if (gap <= reach && gap < least) {
      least = gap;
      best = h.id;
    }
  }
  return best;
}

/** How many strong and faint rings the aim mark draws: `usual` for a finger or a press in progress, one ring and no others for a bare mouse. */
export function ringLimits(
  usual: { strong: number; faint: number },
  mouse: boolean,
  pressed: boolean,
): { strong: number; faint: number } {
  if (!mouse || pressed) return usual;
  return {
    strong: Math.min(usual.strong, MOUSEFIX.idleStrongMax),
    faint: Math.min(usual.faint, MOUSEFIX.idleFaintMax),
  };
}

/** The lift (px) a mouse's launcher gets in a wide, not upright view `w` by `h`: enough to clear the bottom edge at 16:9. */
export function frameLift(w: number, h: number, portrait: boolean): number {
  if (portrait || w / h > MOUSEFIX.frameMaxRatio) return 0;
  return h * MOUSEFIX.frameLiftShare;
}
