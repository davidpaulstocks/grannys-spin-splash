/**
 * Where the launcher points between a finger's shots. It used to keep the last aim for ever: after a
 * short throw to one side it lay small and tipped over in the corner until the next touch. Now, a
 * moment after the finger lets go, it stands up again in the middle, ready; the shot itself is
 * untouched (the aim point is only read for the picture, and the next touch points it at once). A
 * mouse's launcher keeps following the pointer, unless the throw was a short one that laid it down.
 */

import { clamp } from '../../../utils/math';
import { view } from '../../../utils/view';
import type { BarrelRig } from '../../show/rig/BarrelRig';

export const REST_AIM = {
  /** How long after the last touch it starts to come back, and how long the way takes, ms. */
  afterMs: 380,
  overMs: 420,
  /** Where it looks at rest: this share of the view's height down from the top, in the middle. */
  lookDown: 0.3,
  /** A mouse's aim lower than this share of the view lays the launcher down, so it stands up again too. */
  lowAt: 0.55,
} as const;

export interface AimSource {
  readonly aimX: number;
  readonly aimY: number;
  readonly touch: boolean;
  readonly down: boolean;
}

/** How far back to the middle it is `quietMs` after the last touch: 0 to 1, soft at both ends. */
export function restShare(quietMs: number): number {
  const k = clamp((quietMs - REST_AIM.afterMs) / REST_AIM.overMs, 0, 1);
  return k * k * (3 - 2 * k);
}

/** The last aim each rig was given and when it last changed or was held. */
const last = new WeakMap<BarrelRig, { x: number; y: number; at: number }>();

/** One frame of the rig: at the aim, or on its way back to the middle after a finger has let go. */
export function standRig(rig: BarrelRig | null, f: AimSource, nowMs: number): void {
  if (!rig) return;
  let l = last.get(rig);
  if (!l) last.set(rig, (l = { x: f.aimX, y: f.aimY, at: nowMs }));
  const low = f.aimY > view.top + view.height * REST_AIM.lowAt;
  if (!(f.touch || low) || f.down || rig.pulled || l.x !== f.aimX || l.y !== f.aimY) {
    Object.assign(l, { x: f.aimX, y: f.aimY, at: nowMs });
  }
  const k = restShare(nowMs - l.at);
  const restY = view.top + view.height * REST_AIM.lookDown;
  // An aim past the screen's side turns it no further than one at the side does.
  const aimX = clamp(f.aimX, view.left, view.right);
  rig.update(aimX + (view.centreX - aimX) * k, f.aimY + (restY - f.aimY) * k);
}
