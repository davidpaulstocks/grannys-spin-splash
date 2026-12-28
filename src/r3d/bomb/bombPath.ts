/**
 * The bomb's way through space (pure, unit-tested). The game's own bolt flies on the play plane and does
 * all the hitting; the 3D bomb shows on the painted bomb's pixel (its lob included) but starts near the
 * eye, in the pouch, and closes on the plane, so it shrinks by real perspective and is exactly on the
 * painted bomb, at its size, when it lands.
 */

import { mix } from '../launcher/vec';
import { toSpace, type P2, type P3 } from '../project';
import { BOMB } from '../r3d.data';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Where the bomb is at `progress` (0 leaving, 1 landing), having left `from`; `shown` is the painted bomb's place. */
export function bombAt(progress: number, from: P3, shown: P2, d: number): P3 {
  const p = clamp01(progress);
  const z = from.z * Math.pow(1 - p, BOMB.depthEase);
  const join = clamp01(p / BOMB.joinBy);
  const k = join * join * (3 - 2 * join);
  const on = toSpace(shown, z, d);
  // From the pouch it swings onto the painted bomb's line; the depth is the path's own all the way.
  return k >= 1 ? on : { ...mix({ ...from, z }, on, k), z };
}

/** How far through its leg a bolt with `left` px to go is; a new leg (a bounce) begins when its way grows. */
export function legOf(
  leg: { dist: number; last: number },
  left: number,
): { dist: number; last: number; progress: number; bounced: boolean } {
  const bounced = left > leg.last + 2;
  const dist = bounced ? Math.max(1, left) : leg.dist;
  return { dist, last: left, bounced, progress: clamp01(1 - left / dist) };
}
