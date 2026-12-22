/** Which dramatic exit a one-hit target takes: by its kind, never the same twice in a row (pure). */

import type { Reaction } from '../reactions.data';
import type { TargetKind } from '../targets.data';

/** Kinds that take a dramatic exit (treats spill coins, blockers deflate, giants and singers have their own). */
const EXITS: Readonly<Partial<Record<TargetKind, readonly Reaction[]>>> = {
  plain: ['burst', 'spinfly', 'fling', 'popup'],
  baddie: ['burst', 'flop', 'spinfly', 'fling'],
  thief: ['fling', 'spinfly', 'popup', 'burst'],
};

/** The exits a bullseye prefers: the biggest. */
const BIG: readonly Reaction[] = ['burst', 'spinfly'];

/** The exit for a kill of `kind`, or null when the kind keeps its own reaction; never `last`. `r` is a 0..1 roll. */
export function chooseExit(
  kind: TargetKind,
  bullseye: boolean,
  last: Reaction | null,
  r: number,
): Reaction | null {
  const all = EXITS[kind];
  if (!all) return null;
  let pool = all.filter((e) => e !== last);
  if (bullseye) {
    const big = pool.filter((e) => BIG.includes(e));
    if (big.length > 0) pool = big;
  }
  return pool[Math.min(pool.length - 1, Math.floor(r * pool.length))] ?? null;
}
