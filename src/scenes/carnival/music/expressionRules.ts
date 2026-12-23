/**
 * How the band plays, seat by seat (pure, unit-tested; docs/CARNIVAL_ORCHESTRA_STRATEGY.md 5.1 and 5.6):
 * the joined band plays its full parts; a streak lifts one or two musicians to their ornament; an idle
 * player hears the band soften to its light parts past the first four; the cage's hush plays everyone
 * light; a knock-out leaves the bed alone; and after a lost heart the newest musician is away for two bars.
 * None of it takes a musician away for good: what was earned is kept.
 */

import { compileSeats } from '../../../audio/orchestra/compiledScore';
import { metreOf } from '../../../audio/orchestra/metre';
import type { Score } from '../../../audio/orchestra/score.types';
import { EXPRESSION, HOLD, HURT, JOINED_CHARGE } from './music.data';
import type { MusicMode } from './musicRules';

/** Which of the band's first `total` seats have an ornament written. */
export function ornamentedSeats(score: Score, total: number): boolean[] {
  const seats = compileSeats(score, total, metreOf(score, score.bpm));
  return Array.from({ length: total }, (_, i) => seats[i]?.ornament != null);
}

/** One bar of the score, ms. */
export function barMs(score: Score): number {
  const metre = metreOf(score, score.bpm);
  return metre.stepsPerBar * metre.stepSeconds * 1000;
}

/** How many musicians a streak of `streak` splats lifts to their ornament (none on a handheld). */
export function ornamentLift(streak: number, lowPower: boolean): number {
  if (lowPower) return 0;
  return EXPRESSION.ornamentAt.filter((at) => streak >= at).length;
}

/** The `count` newest joined musicians that have an ornament and are playing. */
export function liftedSeats(
  count: number,
  joinOrder: readonly number[],
  ornamented: readonly boolean[],
  playing: readonly boolean[],
): Set<number> {
  const out = new Set<number>();
  for (let i = joinOrder.length - 1; i >= 0 && out.size < count; i--) {
    const seat = joinOrder[i] ?? -1;
    if (ornamented[seat] && playing[seat]) out.add(seat);
  }
  return out;
}

/** The newest joined musician not already away (the first `keep` to join never go), or null. */
export function pickAway(
  joinOrder: readonly number[],
  away: ReadonlySet<number>,
  keep: number = HURT.keep,
): number | null {
  for (let i = joinOrder.length - 1; i >= keep; i--) {
    const seat = joinOrder[i];
    if (seat !== undefined && !away.has(seat)) return seat;
  }
  return null;
}

/** Everything that decides a musician's charge this frame. */
export interface ExpressionInput {
  readonly mode: MusicMode;
  /** Which seats the arrangement plays (the earned band, rearranged for the calm and the boss). */
  readonly playing: readonly boolean[];
  readonly joinOrder: readonly number[];
  readonly lifted: ReadonlySet<number>;
  readonly away: ReadonlySet<number>;
  /** Milliseconds since the last splat. */
  readonly idleMs: number;
  readonly hushed: boolean;
  readonly knockedOut: boolean;
}

/** The charge each seat plays at: 0 silent, light, full, or with its ornament. */
export function seatCharges(e: ExpressionInput): number[] {
  const early = new Set(e.joinOrder.slice(0, EXPRESSION.idleKeeps));
  const idle = e.mode === 'play' && e.idleMs >= EXPRESSION.idleMs;
  return e.playing.map((on, seat) => {
    if (!on || e.knockedOut || e.away.has(seat)) return 0;
    if (e.mode === 'burst') return 1;
    if (e.hushed) return EXPRESSION.lightCharge;
    if (e.lifted.has(seat)) return EXPRESSION.ornamentCharge;
    if (idle && !early.has(seat)) return EXPRESSION.lightCharge;
    return JOINED_CHARGE;
  });
}

/** What the band is held at under water: the cage's hush wins, then a knock-out, then one heart left. */
export type HoldKind = 'open' | keyof typeof HOLD;

export function holdFor(s: { hushed: boolean; knockedOut: boolean; lowHearts: boolean }): HoldKind {
  if (s.hushed) return 'hush';
  if (s.knockedOut) return 'knockedOut';
  return s.lowHearts ? 'lowHearts' : 'open';
}

/** One digit a seat for the read-out: 0 silent, l light, f full, o ornament. */
export function chargeCode(charges: readonly number[]): string {
  return charges
    .map((c) =>
      c <= 0 ? '0' : c >= EXPRESSION.ornamentCharge ? 'o' : c >= JOINED_CHARGE ? 'f' : 'l',
    )
    .join('');
}
