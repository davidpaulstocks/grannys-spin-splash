/** Which skeleton an actor wears, if any: the Garden's gang by its member id, the crows by their picture (pure over its inputs). */

import type { Actor } from '../creatures/castList';
import { RIG_OF_GANG, type RigSpec } from './rigArt.data';
import { RIGGED_KINDS } from './rigged.data';

/** `gang`: whether the whole gang is rigged (`?rigall=0` leaves only the crows). */
export function specOf(
  a: Pick<Actor, 'body' | 'boss'> & { readonly target: { readonly def: { readonly id: string } } | null },
  gang: boolean,
): RigSpec | null {
  if (a.boss) return a.boss.spec;
  const own = a.target && gang ? RIG_OF_GANG[a.target.def.id] : undefined;
  if (own) return own;
  return (a.body && RIGGED_KINDS[a.body.id]) || null;
}
