/** Who hit Granny, how big it is, and how long it must warn (pure, unit-tested; numbers in `hitLayer.data.ts`). */

import { LEAD_MIN_S, SCALE_OF, SHARE_OF, type HitScale, type HitSource } from './hitLayer.data';

/** What a landing missile tells the layer: where it came from, and the picture of it. */
export interface HitInfo {
  source: HitSource;
  icon?: { key: string; frame?: string | number | undefined };
}

/** The part of a missile this reads. */
export interface LandedLike {
  on: boolean;
  x: number;
  img?: { texture?: { key: string }; frame?: { name: string | number } };
}

/** The scale of a hit from `source`. */
export const scaleFor = (source: HitSource): HitScale => SCALE_OF[source];

/** The strength (0 to 1) a hit of `scale` is shown at. */
export const shareFor = (scale: HitScale): number => SHARE_OF[scale];

/** A lunge's or a fast shot's wind-up, ms: what it was, or 0.8 s when that was shorter (it only ever grows). */
export const leadMs = (windMs: number): number => Math.max(windMs, LEAD_MIN_S * 1000);

/**
 * The info for a missile that just landed at `x`: the pool's missile that is off and sits at `x` lends
 * its picture. With no match the hit still has a source, and wears the danger badge.
 */
export function infoFor(source: HitSource, list: readonly LandedLike[], x: number): HitInfo {
  const m = list.find((q) => !q.on && Math.abs(q.x - x) < 1);
  const key = m?.img?.texture?.key;
  return key ? { source, icon: { key, frame: m?.img?.frame?.name } } : { source };
}

/** A hit with no source named: a boss fighting is the source, else `unknown`. */
export const sourceOr = (given: HitSource | undefined, bossFighting: boolean): HitSource =>
  given ?? (bossFighting ? 'boss' : 'unknown');

/** The info a landing carries, or the one a villain fighting (else `unknown`) stands for. */
export const infoOr = (info: HitInfo | undefined, bossFighting: boolean): HitInfo =>
  info ?? { source: sourceOr(undefined, bossFighting) };
