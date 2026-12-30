/** The rules of a miss (pure, unit-tested): whether it costs the chain a step, and the last throw's line of dots. */

import { featureOn } from '../../../../systems/featureSwitch';
import type { Hittable } from '../../controls/fire.types';
import { nearMiss } from '../../juice/juiceRules';
import { LAST_SHOT, MISSFEEL_ON, MISSFEEL_PARAM } from './miss.data';

let on: boolean | null = null;
export const missFeelOn = (): boolean => (on ??= featureOn(MISSFEEL_PARAM, MISSFEEL_ON));
/** Set by tests; null reads the link again. */
export function forceMissFeel(v: boolean | null): void {
  on = v;
}

/** The blaster's miss, told to the line (null: none is up). */
export const lastShot: { missed: (() => void) | null } = { missed: null };

/** The creature a bomb that came down at (x, y) only just missed; null when it was near none. */
export function nearlyHit(x: number, y: number, things: readonly Hittable[]): Hittable | null {
  return (
    nearMiss(
      x,
      y,
      things.filter((h) => h.kind === 'target'),
    )?.spot ?? null
  );
}

export interface Dot {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** The line of dots along the drawn way `path`, evenly spaced; none for a way too short to read. */
export function dotsAlong(path: readonly { readonly x: number; readonly y: number }[]): Dot[] {
  const S = LAST_SHOT;
  const at: number[] = [0];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    if (a && b) at.push((at[i - 1] ?? 0) + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = at[at.length - 1] ?? 0;
  if (total < S.dots * S.nearPx * 2) return [];
  const out: Dot[] = [];
  let i = 1;
  for (let k = 0; k < S.dots; k++) {
    const share = S.from + ((S.to - S.from) * k) / (S.dots - 1);
    const d = share * total;
    while (i < path.length - 1 && (at[i] ?? 0) < d) i++;
    const a = path[i - 1];
    const b = path[i];
    if (!a || !b) break;
    const span = Math.max(1e-6, (at[i] ?? 0) - (at[i - 1] ?? 0));
    const t = Math.min(1, Math.max(0, (d - (at[i - 1] ?? 0)) / span));
    out.push({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      r: S.nearPx + (S.farPx - S.nearPx) * share,
    });
  }
  return out;
}

/** How strong the line is `ms` after the miss: steady, then gone. `telling`: the boss is winding up, and nothing else may ask for the eye. */
export function lineAlpha(ms: number, telling: boolean): number {
  const S = LAST_SHOT;
  if (telling || ms < 0 || ms >= S.goneMs) return 0;
  return ms <= S.stayMs ? S.alpha : (S.alpha * (S.goneMs - ms)) / (S.goneMs - S.stayMs);
}
