/**
 * When a wall enemy comes (pure, injectable random, unit-tested): the first at two minutes in the
 * Garden and sooner elsewhere, then one every 40 to 70 s after the last has gone; at most one at a
 * time. The dirt splat is the main enemy (every other one); between splats come the place's own
 * visitors (a thief, a blocker) and, from the second place, granny's bloomers (the rarer one).
 */

import {
  BLOOMERS_FROM_PLACE,
  BLOOMERS_GAP_FACTOR,
  GARDEN_VARIETY_SEATS,
  ENEMY_FIRST_MS,
  ENEMY_GAP_MS,
  type EnemyKind,
} from './enemy.data';

/** Everything that can be sent: the two drawn enemies and the place's own visitors. */
export type EnemyEvent = EnemyKind | 'thief' | 'blocker';

/** The schedule's memory. */
export interface EnemyState {
  /** Place time the next one is due, ms. */
  readonly nextMs: number;
  /** How many have come this visit. */
  readonly count: number;
  /** One was out on the last frame. */
  readonly wasOut: boolean;
  /** What came last. */
  readonly last: EnemyEvent | null;
}

/** What the schedule needs each frame. */
export interface EnemyInputs {
  readonly placeIndex: number;
  /** Musicians on stage. */
  readonly seated: number;
  /** Live ms in this place. */
  readonly timeMs: number;
  /** An enemy is out now. */
  readonly out: boolean;
  /** Something else owns the stage (a front, a thief, a guest, an offer, a Frenzy). */
  readonly blocked: boolean;
}

export type Random = () => number;

/** The schedule of a place that has just opened. */
export function openingEnemies(placeIndex: number): EnemyState {
  const nextMs = placeIndex === 0 ? ENEMY_FIRST_MS.garden : ENEMY_FIRST_MS.other;
  return { nextMs, count: 0, wasOut: false, last: null };
}

/** Which is next: a splat on every even visit, otherwise the variety (visitors, and bloomers from the second place). */
export function nextKind(placeIndex: number, count: number, seated: number): EnemyEvent {
  if (count % 2 === 0) return 'splat';
  if (placeIndex === 0 && seated < GARDEN_VARIETY_SEATS) return 'splat';
  const pool: readonly EnemyEvent[] =
    placeIndex >= BLOOMERS_FROM_PLACE
      ? ['thief', 'bloomers', 'blocker', 'bloomers']
      : ['thief', 'blocker'];
  return pool[Math.floor(count / 2) % pool.length] ?? 'splat';
}

/** One step: the enemy to send now (or null) and the schedule after. */
export function stepEnemies(
  s: EnemyState,
  i: EnemyInputs,
  random: Random = Math.random,
): { readonly kind: EnemyEvent | null; readonly state: EnemyState } {
  let state = s;
  if (s.wasOut && !i.out) {
    const factor = s.last === 'bloomers' ? BLOOMERS_GAP_FACTOR : 1;
    const gap = (ENEMY_GAP_MS.min + random() * (ENEMY_GAP_MS.max - ENEMY_GAP_MS.min)) * factor;
    state = { ...state, nextMs: i.timeMs + gap };
  }
  state = { ...state, wasOut: i.out };
  if (i.out || i.blocked || i.timeMs < state.nextMs) return { kind: null, state };
  const kind = nextKind(i.placeIndex, state.count, i.seated);
  return { kind, state: { ...state, count: state.count + 1, last: kind, wasOut: true } };
}
