/**
 * When to teach a first purchase (pure, unit-tested). The teaching is one painted hand pressing the
 * button of what the player can buy, once per kind per save. It waits until the thing has been on
 * offer and affordable for a moment (a player who buys at once is never taught), shows one at a
 * time in the order musician, blaster, helper, never while play is not free, and a player who
 * buys the kind while it waits has it counted as done.
 */

import type { BuyKind, BuyOffers } from '../buyOffers';
import type { BuyBarShown } from '../concertRules';
import { TEACH_BLASTER_MAX_RUNG, TEACH_DELAY_MS, TEACH_SEAT_BELOW } from './teach.data';

export const TEACH_ORDER: readonly BuyKind[] = ['seat', 'blaster', 'helper'];

/** What the teacher reads each refresh. */
export interface TeachInput {
  /** Kinds already taught (or bought before the hand came), saved. */
  readonly done: readonly string[];
  /** Per kind: its button is on offer and the bank holds the price, and it is an early purchase worth teaching. */
  readonly ready: Readonly<Record<BuyKind, boolean>>;
  /** A climax, a ride, a pause or a purchase under way: the hand keeps away. */
  readonly blocked: boolean;
}

/** Per kind: how long it has been ready, ms (0 when it is not). */
export type ReadyFor = Readonly<Record<BuyKind, number>>;

/** The kind to teach now: ready for the delay, not done, nothing blocking, the first in order. */
export function teachNow(input: TeachInput, readyFor: ReadyFor): BuyKind | null {
  if (input.blocked) return null;
  for (const kind of TEACH_ORDER) {
    if (!input.done.includes(kind) && input.ready[kind] && readyFor[kind] >= TEACH_DELAY_MS) {
      return kind;
    }
  }
  return null;
}

/** The readiness timers after `deltaMs`: each kind that is ready (and not done) counts up, any other is reset. */
export function advanceReady(prev: ReadyFor, input: TeachInput, deltaMs: number): ReadyFor {
  const next = (kind: BuyKind): number =>
    input.ready[kind] && !input.done.includes(kind) ? prev[kind] + deltaMs : 0;
  return { seat: next('seat'), blaster: next('blaster'), helper: next('helper') };
}

/** Whether a purchase of this kind is early enough to be worth teaching. */
export function earlyEnough(
  kind: BuyKind,
  facts: { seated: number; blasterRung: number | null; helperLevel: number },
): boolean {
  if (kind === 'seat') return facts.seated < TEACH_SEAT_BELOW;
  if (kind === 'blaster') {
    return facts.blasterRung !== null && facts.blasterRung <= TEACH_BLASTER_MAX_RUNG;
  }
  return facts.helperLevel === 0;
}

/** The list of done kinds with `kind` added once. */
export function withDone(done: readonly string[], kind: BuyKind): readonly string[] {
  return done.includes(kind) ? done : [...done, kind];
}

/** Where along the straight line from `a` to `b` the point `t` (0 to 1) is, plus an arc lift so a flight bows upward. */
export function flightPoint(
  a: { x: number; y: number },
  b: { x: number; y: number },
  t: number,
  lift: number,
): { x: number; y: number } {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * lift,
  };
}

/** Per kind: its button shows, the bank holds its price, nothing is under way and it is an early purchase. */
export function readyKinds(f: {
  offers: BuyOffers;
  shown: BuyBarShown;
  coins: number;
  busy: boolean;
  seated: number;
  helperLevel: number;
}): Readonly<Record<BuyKind, boolean>> {
  const can = (price: number | null | undefined, on: boolean): boolean =>
    on && !f.busy && price !== null && price !== undefined && f.coins >= price;
  const facts = {
    seated: f.seated,
    blasterRung: f.offers.blaster?.rung ?? null,
    helperLevel: f.helperLevel,
  };
  return {
    seat: can(f.offers.seat, f.shown.musician) && earlyEnough('seat', facts),
    blaster: can(f.offers.blaster?.price, f.shown.blaster) && earlyEnough('blaster', facts),
    helper: can(f.offers.helper, f.shown.helper) && earlyEnough('helper', facts),
  };
}
