/** Who the light is on (pure, unit-tested). */

import { SPOT } from './clarity.data';

export interface Lit {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly locked: boolean;
}

/** The creature that would be hit: the one locked on, else the nearest to the aim; the one lit now (`keepId`, for `keptMs`) stays until another is clearly nearer. */
export function pickLit(
  list: readonly Lit[],
  aim: { readonly x: number; readonly y: number },
  keepId: number | null,
  keptMs: number,
): number | null {
  const lock = list.find((t) => t.locked);
  if (lock) return lock.id;
  const far = (t: Lit): number => Math.hypot(t.x - aim.x, t.y - aim.y);
  let best: Lit | null = null;
  for (const t of list) if (far(t) <= SPOT.reachPx && (!best || far(t) < far(best))) best = t;
  const kept = list.find((t) => t.id === keepId);
  if (!kept || far(kept) > SPOT.reachPx) return best?.id ?? null;
  if (!best || keptMs < SPOT.keepMs || far(best) > far(kept) - SPOT.keepPx) return kept.id;
  return best.id;
}

/** The tint of the others at strength `k`, 0 to 1. */
export function dimTint(k: number): number {
  const v = Math.round(255 * (1 - (1 - SPOT.dim) * Math.max(0, Math.min(1, k))));
  return (v << 16) | (v << 8) | v;
}
