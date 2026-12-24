/**
 * What the payloads' areas (a geyser's column, a sticky blob's pop, phase 3's clouds, waves, whirls,
 * ice and shards) hit, and how (pure): the creatures a splash reaches (never the boss: a splash never
 * reaches its weak point), each hit as a clean one, so a column or a pop never makes a storm of
 * PERFECTs; which of them the freeze and the vortex may hold.
 */

import type { Bolt, Hittable } from '../../controls/fire.types';
import { BULLSEYE_SHARE, CLEAN_SHARE } from '../../reactions.data';

/** Hits `h` for bolt `b`, `off` px from its centre, the water arriving at (x, y): the scene resolves it. */
export type HitAt = (h: Hittable, b: Bolt, off: number, x: number, y: number) => void;

/** A creature an area may hit: a target that is not the boss. */
export function plainTarget(h: Hittable): boolean {
  return h.kind === 'target' && !(h.ref as { isBoss?: boolean } | null)?.isBoss;
}

/**
 * A copy of bolt `b` for the hits its payload makes after it has landed (a column, a cloud, a wave, a
 * whirl, a wrap, shards): its own set of things hit, and never the first shot's bullseye, which belongs
 * to the hit it lands with (a whole column of slowed PERFECTs would be too much).
 */
export function laterBolt(b: Bolt): Bolt {
  return { ...b, hits: new Set<number>(), perfect: false };
}

/** Whether `h` is a plain creature still live (not already sent off by a hit this frame). */
export function livePlain(h: Hittable): boolean {
  return plainTarget(h) && (h.ref as { state?: string } | null)?.state === 'live';
}

/** Whether the freeze or the vortex may hold `h`: a live plain creature, never the singer. */
export function holdable(h: Hittable): boolean {
  return livePlain(h) && (h.ref as { def?: { kind?: string } }).def?.kind !== 'singer';
}

/** How far from a creature's centre an area's hit is said to land: between a bullseye's and a graze's, a clean hit. */
export function cleanOff(r: number): number {
  return r * ((BULLSEYE_SHARE + CLEAN_SHARE) / 2);
}
