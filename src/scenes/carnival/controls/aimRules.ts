/** Pure aim resolution for a press at a point: what the water is really aimed at (no Phaser, unit-tested). */

import { isGoldThing } from '../duel/goldLive';
import { assistedAim, type AssistTarget } from '../powerRules';

export interface AimEntry {
  /** Where the water is sent: for a moving creature, where it will be when the bomb arrives. */
  readonly t: AssistTarget;
  readonly id: number;
  /** Where the player sees it now, when `t` is led ahead of it (a press on either counts). */
  readonly seen?: { readonly x: number; readonly y: number };
}

/** How far `p` is outside an entry's body, px (negative inside): the nearer of its seen and led spots. */
export function gapTo(e: AimEntry, x: number, y: number): number {
  const led = Math.hypot(x - e.t.x, y - e.t.y);
  const seen = e.seen ? Math.hypot(x - e.seen.x, y - e.seen.y) : led;
  return Math.min(led, seen) - e.t.r;
}

/** A prize's capture radius is this much wider than its hit circle, so a floating heart is easy to catch. */
export const PRIZE_CAPTURE = 1.3;

/** How far `(x, y)` is outside a prize's widened capture circle (negative inside). */
export function prizeGap(e: AimEntry, x: number, y: number): number {
  const led = Math.hypot(x - e.t.x, y - e.t.y);
  const seen = e.seen ? Math.hypot(x - e.seen.x, y - e.seen.y) : led;
  return Math.min(led, seen) - e.t.r * PRIZE_CAPTURE;
}

/** `entries` with the gold thing first: of two prizes a throw could mean, it is always the one that would cost her a heart. */
export function goldFirst(entries: readonly AimEntry[]): readonly AimEntry[] {
  const g = entries.find((e) => isGoldThing(e.id));
  return g ? [g, ...entries.filter((e) => e !== g)] : entries;
}

/** The prize (heart, coin, treat, Gong) whose capture circle holds `(x, y)` (extra `pad` px allowed), nearest first; it beats any creature there. */
export function prizeAt(
  x: number,
  y: number,
  entries: readonly AimEntry[],
  pad = 0,
): AimEntry | null {
  let best: AimEntry | null = null;
  let bestGap = pad;
  for (const e of entries) {
    if (!e.t.prize) continue;
    const gap = prizeGap(e, x, y);
    if (gap <= pad && isGoldThing(e.id)) return e;
    if (gap <= bestGap) {
      best = e;
      bestGap = gap;
    }
  }
  return best;
}

export interface ResolvedAim {
  readonly x: number;
  readonly y: number;
  /** The aim sits on a fixture (a prop, the Gong): the bolt must not home or ricochet away from it. */
  readonly fixed: boolean;
  /** The prize the aim was put on: the bolt is tested only against it. */
  readonly prizeId?: number;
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
  const prize = prizeAt(ax, ay, entries);
  if (prize) return { x: prize.t.x, y: prize.t.y, fixed: true, prizeId: prize.id };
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
    const gap = gapTo(e, x, y);
    if (gap <= bestGap) {
      best = e;
      bestGap = gap;
    }
  }
  return best;
}
