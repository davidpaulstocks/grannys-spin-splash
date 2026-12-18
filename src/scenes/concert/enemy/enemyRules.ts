/** Pure rules of the wall enemies: what they cover, how far they are cleared, when they nag or leave (unit-tested). */

import {
  COVER_MAX,
  COVER_PAD_PX,
  COVER_PLACES_PER_EXTRA,
  ENEMY_BONUS_TICKS,
  ENEMY_LEAVING_MS,
  ENEMY_STAY_MS,
  ENEMY_WATER_MS,
  NAG_AFTER_MS,
  NAG_EVERY_MS,
  NAG_SHIVER_MS,
  SPLAT_THIN_ALPHA,
  SPLAT_THIN_SCALE,
  type EnemyKind,
} from './enemy.data';

/** A point on the wall. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** An instrument as the cover sees it. */
export interface Body extends Point {
  readonly r: number;
}

/** How many instruments `kind` covers: the first of a session one, then more by the place; never half the band. */
export function coverCount(
  kind: EnemyKind,
  placeIndex: number,
  seated: number,
  nth: number,
): number {
  const wanted =
    kind === 'bloomers'
      ? placeIndex >= COVER_PLACES_PER_EXTRA
        ? 2
        : 1 + (nth > 0 ? 1 : 0)
      : nth === 0
        ? 1
        : Math.min(COVER_MAX, 2 + Math.floor(placeIndex / COVER_PLACES_PER_EXTRA));
  const cap = Math.max(1, Math.floor((seated - 1) / 2));
  return Math.max(1, Math.min(wanted, cap, seated));
}

/** The indices of the `count` instruments nearest to the one at `centre` (itself first). */
export function pickCovered(bodies: readonly Point[], centre: number, count: number): number[] {
  const from = bodies[centre];
  if (!from) return [];
  return bodies
    .map((b, i) => ({ i, d: Math.hypot(b.x - from.x, b.y - from.y) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, count)
    .map((e) => e.i);
}

/** The middle of the covered group and the radius that holds all of it. */
export function coverOf(bodies: readonly Body[]): {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
} {
  if (bodies.length === 0) return { x: 0, y: 0, radius: 0 };
  const x = bodies.reduce((s, b) => s + b.x, 0) / bodies.length;
  const y = bodies.reduce((s, b) => s + b.y, 0) / bodies.length;
  const radius = Math.max(...bodies.map((b) => Math.hypot(b.x - x, b.y - y) + b.r)) + COVER_PAD_PX;
  return { x, y, radius };
}

/** How far cleared, 0 to 1, after `waterMs` of water. */
export function clearedShare(kind: EnemyKind, waterMs: number): number {
  return Math.max(0, Math.min(1, waterMs / ENEMY_WATER_MS[kind]));
}

/** What a thinning splat looks like at `progress`: scale and alpha factors. */
export function thinning(progress: number): { readonly scale: number; readonly alpha: number } {
  const p = Math.max(0, Math.min(1, progress));
  return { scale: 1 - SPLAT_THIN_SCALE * p, alpha: 1 - SPLAT_THIN_ALPHA * p };
}

/** True once an enemy has stayed its whole time. */
export function hasDried(kind: EnemyKind, ageMs: number): boolean {
  return ageMs >= ENEMY_STAY_MS[kind];
}

/** True during the last stretch before it leaves by itself. */
export function isLeaving(kind: EnemyKind, ageMs: number): boolean {
  return ageMs >= ENEMY_STAY_MS[kind] - ENEMY_LEAVING_MS;
}

/** True while an untouched enemy shivers to be noticed. */
export function isNagging(ageMs: number, waterMs: number): boolean {
  if (waterMs > 0 || ageMs < NAG_AFTER_MS) return false;
  return (ageMs - NAG_AFTER_MS) % NAG_EVERY_MS < NAG_SHIVER_MS;
}

/** The coins a cleared enemy pays, from one full-band tick (a treat's size), at least one. */
export function enemyBonus(fullTick: number): number {
  return Math.max(1, Math.round(fullTick * ENEMY_BONUS_TICKS));
}
