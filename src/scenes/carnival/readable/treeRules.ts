/** The big tree stands out of the creature lane (pure, unit-tested): further to the side and a little smaller. */

import { readableOn } from './readableRules';
import { TREE } from './readable.data';

interface Place<I extends string> {
  readonly id: I;
  readonly x: number;
  readonly z: number;
  readonly h: number;
}

/** `own` with the tree (only) moved and shrunk when the switch is on; anything else is returned as it was. */
export function clearLane<I extends string>(
  own: readonly Place<I>[],
  tall: boolean,
  on: boolean = readableOn(),
): readonly Place<I>[] {
  if (!on) return own;
  const t = tall ? TREE.tall : TREE.wide;
  return own.map((p) => (p.id === 'tree' ? { ...p, x: t.x, h: t.h } : p));
}
