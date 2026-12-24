/**
 * What the phase-2 payloads' areas (a geyser's column, a sticky blob's pop) hit, and how (pure): the
 * creatures a splash reaches (never the boss: a splash never reaches its weak point), each hit as a
 * clean one, so a column or a pop never makes a storm of PERFECTs.
 */

import type { Bolt, Hittable } from '../../controls/fire.types';
import { BULLSEYE_SHARE, CLEAN_SHARE } from '../../reactions.data';

/** Hits `h` for bolt `b`, `off` px from its centre, the water arriving at (x, y): the scene resolves it. */
export type HitAt = (h: Hittable, b: Bolt, off: number, x: number, y: number) => void;

/** A creature an area may hit: a target that is not the boss. */
export function plainTarget(h: Hittable): boolean {
  return h.kind === 'target' && !(h.ref as { isBoss?: boolean } | null)?.isBoss;
}

/** How far from a creature's centre an area's hit is said to land: between a bullseye's and a graze's, a clean hit. */
export function cleanOff(r: number): number {
  return r * ((BULLSEYE_SHARE + CLEAN_SHARE) / 2);
}
