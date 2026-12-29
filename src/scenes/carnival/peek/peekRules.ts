/**
 * Hide and splash, the pure rules (unit-tested): the turns a creature takes behind and out of cover, which
 * cover it goes to, and where it stands there. Water counts only while it is out: in hiding and while only
 * its ears show nothing can touch it.
 */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { GARDEN_PEEK_ON, PEEK, PEEK_PARAM } from './peek.data';

export function peekOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = GARDEN_PEEK_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(PEEK_PARAM) === '0');
}

export type PeekPhase = 'hidden' | 'tell' | 'emerge' | 'exposed' | 'duck' | 'gone';
export type PeekSide = 'over' | 'left' | 'right';

export interface PeekPlan {
  readonly exposeMs: number;
  readonly trips: number;
}

const at = <T>(list: readonly T[], inRound: number): T =>
  list[Math.max(0, Math.min(list.length - 1, inRound - 1))] as T;
export const planFor = (inRound: number): PeekPlan => ({
  exposeMs: at(PEEK.exposeMs, inRound),
  trips: at(PEEK.trips, inRound),
});
export const peekShare = (inRound: number): number => at(PEEK.share, inRound);

export interface Peeker {
  phase: PeekPhase;
  ms: number;
  /** Times it has come out. */
  trip: number;
  /** How long this turn in the open was held for a bomb on its way, ms. */
  heldMs: number;
}
export const newPeeker = (): Peeker => ({ phase: 'hidden', ms: 0, trip: 0, heldMs: 0 });

function lengthOf(p: Peeker, plan: PeekPlan): number {
  switch (p.phase) {
    case 'hidden':
      return p.trip === 0 ? PEEK.firstMs : PEEK.hiddenMs;
    case 'tell':
      return PEEK.tellMs;
    case 'emerge':
      return PEEK.emergeMs;
    case 'exposed':
      return plan.exposeMs;
    case 'duck':
      return PEEK.duckMs;
    default:
      return Infinity;
  }
}

/** `dt` ms pass. `chased`: a bomb is on its way to it. True when a new phase has just begun. */
export function stepPeek(p: Peeker, plan: PeekPlan, dt: number, chased: boolean): boolean {
  p.ms += dt;
  if (p.ms < lengthOf(p, plan)) return false;
  if (p.phase === 'exposed' && chased && p.heldMs < PEEK.holdMs) {
    p.heldMs += dt;
    return false;
  }
  if (p.phase === 'gone') return false;
  p.ms = 0;
  if (p.phase === 'hidden') p.phase = p.trip >= plan.trips ? 'gone' : 'tell';
  else if (p.phase === 'tell') p.phase = 'emerge';
  else if (p.phase === 'emerge') {
    p.phase = 'exposed';
    p.trip++;
    p.heldMs = 0;
  } else if (p.phase === 'exposed') p.phase = 'duck';
  else p.phase = 'hidden';
  return true;
}

const ease = (t: number): number => t * t * (3 - 2 * t);
const back = (t: number): number => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

/** How far out the warning is, so that a set share of a creature `size` px tall shows past the leaves. */
export function tellOut(c: Leaves, side: PeekSide, size: number): number {
  const way = side === 'over' ? c.ry : c.rx;
  const to = way - size * (0.5 - PEEK.tellShows);
  return Math.max(0, Math.min(0.8, to / (way + size * PEEK.clear)));
}

/** How far out it is: 0 behind, 1 in the open (`tell`: how far the warning is). */
export function outShare(p: Peeker, tell: number): number {
  const k = (ms: number): number => Math.min(1, p.ms / ms);
  switch (p.phase) {
    case 'tell':
      return tell * ease(Math.min(1, k(PEEK.tellMs) * 1.8));
    case 'emerge':
      return tell + (1 - tell) * back(k(PEEK.emergeMs));
    case 'exposed':
      return 1;
    case 'duck':
      return 1 - ease(k(PEEK.duckMs));
    default:
      return 0;
  }
}

/** Whether water counts now: in the open, and the last half of the way out or the first of the way back. */
export const canHit = (p: Peeker): boolean =>
  p.phase === 'exposed' ||
  (p.phase === 'emerge' && p.ms > PEEK.emergeMs * 0.4) ||
  (p.phase === 'duck' && p.ms < PEEK.duckMs * 0.45);

/** A cover's round of leaves, as it shows. */
export interface Leaves {
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
}

/** Where a creature `size` px tall is, `out` of the way from the leaves' middle to its place on `side`. */
export function peekPose(
  c: Leaves,
  side: PeekSide,
  size: number,
  out: number,
): { x: number; y: number } {
  const hide = { x: c.x, y: c.y };
  const by = size * PEEK.clear;
  const to =
    side === 'over'
      ? { x: c.x, y: c.y - c.ry - by }
      : { x: c.x + (side === 'left' ? -1 : 1) * (c.rx + by), y: c.y + c.ry * 0.25 };
  return { x: hide.x + (to.x - hide.x) * out, y: hide.y + (to.y - hide.y) * out };
}

/** The sides of `c` where a creature stands wholly on a screen `half` px each way. */
export function sidesOf(c: Leaves, size: number, half: number): PeekSide[] {
  const reach = c.rx + size * (PEEK.clear + 0.5);
  const out: PeekSide[] = ['over'];
  if (c.x - reach > -half) out.push('left');
  if (c.x + reach < half) out.push('right');
  return out;
}

/** Which cover next: one nobody has, never the one it was at when there is another; `near` breaks the tie for a newcomer. */
export function coverFor<T extends Leaves & { readonly id: string }>(
  covers: readonly T[],
  taken: ReadonlySet<string>,
  was: string | null,
  near: { x: number; y: number } | null,
  rnd: number,
): T | null {
  const free = covers.filter((c) => !taken.has(c.id));
  const other = free.filter((c) => c.id !== was);
  const list = other.length > 0 ? other : free;
  if (near && list.length > 0) {
    const far = (c: T): number => Math.hypot(c.x - near.x, c.y - near.y);
    return [...list].sort((a, b) => far(a) - far(b))[0] ?? null;
  }
  return list[Math.floor(rnd * list.length)] ?? null;
}
