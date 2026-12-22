/** Pure aim resolution for a press at a point: what the water is really aimed at (no Phaser, unit-tested). */

import { assistedAim, type AssistTarget } from '../powerRules';

export interface AimEntry {
  readonly t: AssistTarget;
  readonly id: number;
}

export interface ResolvedAim {
  readonly x: number;
  readonly y: number;
  /** The aim sits on a fixture (a prop, the Gong): the bolt must not home or ricochet away from it. */
  readonly fixed: boolean;
}

/** A point is on a fixture this near its edge, px. */
const FIXED_SLACK_PX = 4;

/** The fixed entry the point is on, if any (the smallest gap wins). */
export function fixtureAt(x: number, y: number, entries: readonly AimEntry[]): AimEntry | null {
  let best: AimEntry | null = null;
  let bestGap = FIXED_SLACK_PX;
  for (const e of entries) {
    if (!e.t.fixed) continue;
    const gap = Math.hypot(x - e.t.x, y - e.t.y) - e.t.r;
    if (gap <= bestGap) {
      best = e;
      bestGap = gap;
    }
  }
  return best;
}

/**
 * Where a press at (ax, ay) really aims. The very first shot goes dead at the nearest creature
 * (fixtures are skipped unless the press is on one). Later shots are pulled toward the nearest
 * entry, fixtures included, so a press on a prop is never dragged off it by a creature nearby.
 */
export function resolveTapAim(
  ax: number,
  ay: number,
  entries: readonly AimEntry[],
  o: { first: boolean; strength: number; touch: boolean },
): ResolvedAim {
  const onFixture = fixtureAt(ax, ay, entries);
  if (onFixture) return { x: ax, y: ay, fixed: true };
  if (o.first) {
    const live = entries.filter((e) => !e.t.fixed);
    if (live.length > 0) {
      const nearest = live.reduce((a, b) =>
        Math.hypot(a.t.x - ax, a.t.y - ay) <= Math.hypot(b.t.x - ax, b.t.y - ay) ? a : b,
      );
      return { x: nearest.t.x, y: nearest.t.y, fixed: false };
    }
  }
  const pulled = assistedAim(
    ax,
    ay,
    entries.map((e) => e.t),
    o.strength,
    o.touch,
  );
  return { x: pulled.x, y: pulled.y, fixed: fixtureAt(pulled.x, pulled.y, entries) !== null };
}

/** The entry (creature, prop or the Gong) the point is inside of, if any. */
export function insideAny(x: number, y: number, entries: readonly AimEntry[]): AimEntry | null {
  let best: AimEntry | null = null;
  let bestGap = 0;
  for (const e of entries) {
    const gap = Math.hypot(x - e.t.x, y - e.t.y) - e.t.r;
    if (gap <= bestGap) {
      best = e;
      bestGap = gap;
    }
  }
  return best;
}
