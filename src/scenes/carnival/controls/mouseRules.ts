/** Pure rules of the point-and-click scheme: where the landing ring may stand, and when a held button throws again. */

import { CTL } from './controls.data';
import type { Pt } from './slingRules';

/** A press this close to the blaster (px) goes straight to the sling; a press anywhere else becomes one once dragged (`dragRules.ts`). */
export const SLING_ZONE_PX = 130;
/** Held button: ms between throws. */
export const HOLD_THROW_MS = 520;
/** The ring is not shown for a cursor this near (or below) the blaster's height, px above the muzzle. */
export const MIN_RISE_PX = 70;

/** Whether a press at `p` begins a drag-back from the blaster at `muzzle` (the sling takes it). */
export function inSlingZone(p: Pt, muzzle: Pt): boolean {
  return p.y > muzzle.y - 40 && Math.hypot(p.x - muzzle.x, p.y - muzzle.y) <= SLING_ZONE_PX;
}

/** Whether a cursor aims at the stage (clearly above the blaster) so the landing ring shows. */
export function aimsAtStage(p: Pt, muzzle: Pt): boolean {
  return muzzle.y - p.y >= MIN_RISE_PX;
}

/** The throw's power (0..1) for a landing `dist` px away when the stage's reach is `reach` px. */
export function powerForDist(dist: number, reach: number): number {
  return Math.max(0, Math.min(1, dist / Math.max(1, reach)));
}

/** Whether a held button may throw again at `now`, the last throw at `last`. */
export function holdDue(now: number, last: number): boolean {
  return now - last >= HOLD_THROW_MS;
}

/** The bomb size for a click-throw of `power`. */
export function clickSize(power: number): number {
  return CTL.sizeMin + (CTL.sizeMax - CTL.sizeMin) * power;
}

/**
 * Whether the sling owns a press from its start in the mouse scheme: a finger always, a mouse in the zone (a mouse press
 * elsewhere is read on movement by `PressSplit` and handed over once dragged).
 * The sling is built before the scheme's own listeners, so it must decide for itself and not rely on the claim.
 */
export function pressBeginsSling(wasTouch: boolean, p: Pt, muzzle: Pt): boolean {
  return wasTouch || inSlingZone(p, muzzle);
}
