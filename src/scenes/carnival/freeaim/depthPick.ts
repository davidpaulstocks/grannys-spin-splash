/**
 * Depth-aware picking (pure, unit-tested; docs/GARDEN_CSTICK_2026-12-29.md). The cue (highlight, lock, ring), the planned landing and the
 * bomb all answer to one point: where the throw LANDS. A creature on the ray in front of that point is flown over; a creature at the
 * landing (or within a few px of its body) is the target. Option c's snap glides the landing toward such a creature and lets go smoothly,
 * with no hold, as soon as the player moves the landing on.
 */

import { featureOn } from '../../../systems/featureSwitch';
import { gapTo, type AimEntry } from '../controls/aimRules';
import { AIM_OPTION, CUEPICK, CUEPICK_ON, CUEPICK_PARAM } from './freeaim.data';
import { padFor, snapFor } from '../touchfix/fingerWiden';

export interface Pt {
  readonly x: number;
  readonly y: number;
}
export interface Body {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** Whether the depth-aware cue plays. */
export const cuePickOn = (): boolean => featureOn(CUEPICK_PARAM, CUEPICK_ON);

const smooth = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

/** How far `at` is outside a body, px (negative inside). */
export const bodyGap = (at: Pt, b: Body): number => Math.hypot(at.x - b.x, at.y - b.y) - b.r;

/** Whether a body is at the landing: its body is within `pad` px of it. */
export const atLanding = (land: Pt, b: Body, pad: number = padFor(CUEPICK.padPx)): boolean =>
  bodyGap(land, b) <= pad;

/** Option c's snap weight for a landing `gap` px outside a body: 1 inside the core, a smooth fall to 0 at the release distance. */
export function snapWeight(gap: number, s: { core: number; release: number; wmax: number } = snapFor(CUEPICK.snap)): number {
  if (gap <= s.core) return s.wmax;
  if (gap >= s.release) return 0;
  return s.wmax * (1 - smooth((gap - s.core) / (s.release - s.core)));
}

/** The landing drawn toward the creature nearest it by its snap weight (option c only; the point itself otherwise). Also the creature, when the weight names it. */
export function glide(
  land: Pt,
  entries: readonly AimEntry[],
  option: string = AIM_OPTION,
): { at: Pt; entry: AimEntry | null } {
  if (option !== 'c') return { at: land, entry: null };
  let best: AimEntry | null = null;
  let bestGap = Infinity;
  for (const e of entries) {
    if (e.t.fixed || e.t.prize) continue;
    const g = gapTo(e, land.x, land.y);
    if (g < bestGap) {
      bestGap = g;
      best = e;
    }
  }
  if (!best) return { at: land, entry: null };
  const w = snapWeight(bestGap);
  if (w <= 0) return { at: land, entry: null };
  return {
    at: { x: land.x + (best.t.x - land.x) * w, y: land.y + (best.t.y - land.y) * w },
    entry: best,
  };
}

/** Whether an aim entry the line passes through may still be named the target: a prize or fixture always; a creature only if the landing is at it. */
export function entryStays(land: Pt, e: AimEntry | null, pad: number = padFor(CUEPICK.padPx)): boolean {
  if (!e) return false;
  if (e.t.prize || e.t.fixed) return true;
  return gapTo(e, land.x, land.y) <= pad;
}

/** The hittables the preview and the bomb may meet: every creature at the landing, and everything that is not a creature (cage, gong, props, missiles). */
export function meetable<T extends Body & { kind: string }>(
  things: readonly T[],
  land: Pt,
  pad: number = padFor(CUEPICK.padPx),
): T[] {
  return things.filter((h) => h.kind !== 'target' || atLanding(land, h, pad));
}

/** Whether a bolt that lands at `at` flies over `h` (a creature not at the landing). */
export const flownOver = (at: Pt | undefined, h: Body & { kind: string }): boolean =>
  !!at && h.kind === 'target' && !atLanding(at, h);
