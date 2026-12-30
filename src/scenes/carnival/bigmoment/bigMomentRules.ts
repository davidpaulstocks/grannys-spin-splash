/** The big bonus moments' pure rules (unit-tested): which moment a world has, what it throws, and what it pays. */

import { CALM_WAVES } from '../calm/calm.data';
import { pick } from '../calm/calmRules';
import {
  BALLOON_ID,
  MOMENT_KINDS,
  MOMENT_PAY_PER_PLACE,
  PARADE,
  PINATA,
  PINATA_ID,
  ZEPPELIN_ID,
  type MomentKind,
} from './bigMoment.data';

/** The moment of the world at `placeIndex` on the journey: the next in the list each world, and on each further lap. */
export function momentFor(placeIndex: number, round = 0): MomentKind {
  const n = MOMENT_KINDS.length;
  return MOMENT_KINDS[(((placeIndex + round) % n) + n) % n] ?? 'parade';
}

/** Balloons in a parade. */
export const paradeSize = (): number => pick<number>(PARADE.count, CALM_WAVES.parade.balloons);

/** The target defs a moment throws onto the wall (none for the Gong: its own director flies it). */
export function momentIds(kind: MomentKind): string[] {
  if (kind === 'parade') return Array.from({ length: paradeSize() }, () => BALLOON_ID);
  if (kind === 'pinata') return [PINATA_ID];
  return kind === 'zeppelin' ? [ZEPPELIN_ID] : [];
}

const grown = (gold: number, placeIndex: number): number =>
  Math.round(gold * (1 + MOMENT_PAY_PER_PLACE * Math.max(0, placeIndex)));

/** The extra gold for the `n`th balloon popped (1 is the first): it climbs, and never runs past the ladder. */
export function paradeStep(n: number, placeIndex = 0): number {
  const i = Math.min(PARADE.ladder.length, Math.max(1, n)) - 1;
  return grown(PARADE.ladder[i] ?? 0, placeIndex);
}

/** Whether a parade of which `popped` were splashed and `gone` got away has paid out its jackpot: every one popped. */
export function paradeWon(popped: number, gone: number, count: number = paradeSize()): boolean {
  return gone === 0 && popped >= count;
}

export const paradeJackpot = (placeIndex = 0): number => grown(PARADE.jackpot, placeIndex);
export const pinataBonus = (placeIndex = 0): number => grown(PINATA.bonus, placeIndex);

/** What a burst pinata throws out: its treats, each with the way it flies (x, y in px/s), fanned evenly. Never more than the list. */
export function pinataBurst(): { id: string; vx: number; vy: number }[] {
  const n = PINATA.treats.length;
  return PINATA.treats.map((id, i) => {
    const k = n > 1 ? i / (n - 1) - 0.5 : 0;
    return { id, vx: k * 2 * PINATA.spread, vy: -PINATA.popUp * (1 - 0.35 * Math.abs(k * 2)) };
  });
}

/** The moments that throw a line of cute things (the parade's balloons): a place with its own gang is thrown only gang members, so it gets none. The pinata and the zeppelin are one big set piece each and stay. */
const CUTE_MOMENTS: readonly MomentKind[] = ['parade'];

/** The moment a place has: the rotation's, except that a gang place other than the Garden swaps a cute one for the Gong. */
export function momentIn(placeIndex: number, round: number, ownGang: boolean): MomentKind {
  const kind = momentFor(placeIndex, round);
  return ownGang && CUTE_MOMENTS.includes(kind) ? 'gong' : kind;
}
