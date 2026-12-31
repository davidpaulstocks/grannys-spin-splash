/** The pull as pure rules (unit-tested): what a hold or a drag charges, and how far it winds the wheel back. The charge sets the show only (`spinLook`), never the result. */

import { CHARGE } from '../../reward/reward.data';
import { chargeOf, type SpinLook } from '../../reward/rewardRules';
import { landingNear, type Finish, type SpinPlan } from './finishRules';
import { PULL, SPIN } from './spin.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** How far drawn the knob is: by the finger's way down or by the time held, whichever is more. */
export const drawnK = (heldMs: number, dragPx: number): number =>
  clamp01(Math.max(dragPx / PULL.dragPx, heldMs / CHARGE.fullMs));

/** The charge a pull is let go with: a plain tap or click gives the wheel's own. */
export const chargeFor = (heldMs: number, dragPx: number): number =>
  dragPx < PULL.dragPx * PULL.tapShare ? chargeOf(heldMs) : drawnK(heldMs, dragPx);

/** How far drawn the knob is shown `h` (0 to 1) through the hand's stroke: down with the hand, then let go. */
export function inviteK(h: number | null): number {
  const { drawn, downShare, offFrom } = PULL.invite;
  if (h === null || h >= offFrom) return 0;
  const k = clamp01(h / downShare);
  return drawn * k * k * (3 - 2 * k);
}

/** How far back the wheel is wound at `k` of a pull, radians (stiffer the further it goes). */
export const windOf = (k: number): number =>
  ((PULL.windDeg * Math.PI) / 180) * (1 - Math.pow(1 - clamp01(k), 1.7));

/** The spin a look makes from the angle the wheel was let go at. */
export function planSpin(
  look: SpinLook,
  o: {
    readonly n: number;
    readonly winner: number;
    readonly from: number;
    readonly finish: Finish;
    readonly reduced: boolean;
  },
): SpinPlan {
  const turns = o.reduced ? look.turns : look.turns * SPIN.turnShare;
  return {
    from: o.from,
    to: landingNear(o.n, o.winner, o.from, turns),
    ms: look.spinMs,
    n: o.n,
    finish: o.finish,
  };
}
