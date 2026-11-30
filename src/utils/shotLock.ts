/**
 * What a shot is allowed to hit, decided when it is fired (pure, no Phaser).
 *
 * Water flies from Granny at the bottom centre toward the aim point and is
 * absorbed by the first instrument it touches. A blocker parked between two
 * rows, a thief's host or a treat behind the front row can sit right on the
 * line to a nearer instrument, so a shot aimed at it would be spent on that
 * instrument and never arrive. A shot locked onto a visitor therefore flies
 * over every instrument and is tested only against visitors; a shot locked
 * onto an instrument is tested only against that instrument (it was already
 * so: see `WaterParticle.getCandidates`).
 *
 * A free shot (2026-11-27 free aim: the pointer is outside every capture
 * radius) flies to the pointer and may only hit an instrument whose body
 * contains that aim point, so it is never eaten by one merely on the way.
 */

import { distance } from './math';

/** Hit-test ring: a shot registers within a spinner's radius plus this of its centre, px. */
export const SPINNER_HIT_RING_PADDING = 8;

/** Where a visitor can be aimed at, and how generous the target is. */
export interface LockPoint {
  readonly x: number;
  readonly y: number;
  readonly aimRadius: number;
  /**
   * A wider radius within which it still takes the aim, unless the pointer is
   * inside an instrument's body (a treat flying past, the Golden Spinner).
   */
  readonly reach?: number;
}

/** An instrument's body as the lock sees it: centre and radius. */
export interface LockBody {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** What a shot is locked onto when it leaves the gun. */
export type ShotLock = 'visitor' | 'spinner' | 'free';

/**
 * The nearest visitor whose aim ring contains the aim point, or null.
 * `margin` widens every ring (the same generosity the pickups get). A visitor
 * with a `reach` also takes an aim point within that wider radius, but only
 * while the point is not inside one of `bodies`: a player whose pointer is on
 * an instrument keeps that instrument.
 */
export function pickVisitorLock<T extends LockPoint>(
  aimX: number,
  aimY: number,
  visitors: readonly T[],
  margin: number,
  bodies: readonly LockBody[] = [],
): T | null {
  let best: T | null = null;
  let bestD = Infinity;
  let onBody: boolean | null = null;
  for (const v of visitors) {
    const d = distance(aimX, aimY, v.x, v.y);
    if (d >= bestD) continue;
    let takes = d < v.aimRadius + margin;
    if (!takes && v.reach !== undefined && d < v.reach) {
      onBody ??= bodies.some((b) => distance(aimX, aimY, b.x, b.y) < b.r);
      takes = !onBody;
    }
    if (takes) {
      best = v;
      bestD = d;
    }
  }
  return best;
}

/** What the aim is taken by before any instrument: a visitor, the bonus (Golden) spinner, or nothing. */
export type AimLock<V, B> =
  | { readonly kind: 'visitor'; readonly visitor: V }
  | { readonly kind: 'bonus'; readonly bonus: B }
  | null;

/**
 * Decides what takes the aim before the instruments do. A visitor and the
 * bonus spinner are each picked by `pickVisitorLock` (the bonus with its own
 * `bonusPad` and `bonusReach`); when both would take it, the nearer wins.
 */
export function pickAimLock<V extends LockPoint, B extends LockBody>(
  aim: { readonly x: number; readonly y: number },
  visitors: readonly V[],
  bonus: B | null,
  bodies: readonly LockBody[],
  tuning: { readonly margin: number; readonly bonusPad: number; readonly bonusReach: number },
): AimLock<V, B> {
  const visitor = pickVisitorLock(aim.x, aim.y, visitors, tuning.margin, bodies);
  const bonusPoint = bonus
    ? { x: bonus.x, y: bonus.y, aimRadius: bonus.r, reach: tuning.bonusReach }
    : null;
  const onBonus =
    bonusPoint !== null &&
    pickVisitorLock(aim.x, aim.y, [bonusPoint], tuning.bonusPad, bodies) !== null;
  if (bonus && onBonus) {
    const nearer =
      visitor === null ||
      distance(aim.x, aim.y, bonus.x, bonus.y) < distance(aim.x, aim.y, visitor.x, visitor.y);
    if (nearer) return { kind: 'bonus', bonus };
  }
  return visitor ? { kind: 'visitor', visitor } : null;
}

/** How a shot should behave: over the wall to a visitor, onto one instrument, or loose. */
export function resolveShotLock(onVisitor: boolean, hasSpinnerTarget: boolean): ShotLock {
  if (onVisitor) return 'visitor';
  return hasSpinnerTarget ? 'spinner' : 'free';
}

/**
 * The instruments a shot of this kind may hit: none for a visitor lock, its
 * target for a spinner lock, and for a free shot only those whose body
 * (`bodyRadius` plus the hit-ring padding) contains the aim point.
 */
export function spinnersForShot<S extends { readonly x: number; readonly y: number }>(
  lock: ShotLock,
  target: S | null,
  all: readonly S[],
  aim: { readonly x: number; readonly y: number },
  bodyRadius: (s: S) => number,
): readonly S[] {
  if (lock === 'visitor') return [];
  if (lock === 'spinner' && target) return [target];
  return all.filter(
    (s) => distance(aim.x, aim.y, s.x, s.y) < bodyRadius(s) + SPINNER_HIT_RING_PADDING,
  );
}
