/** Which skeleton an actor wears, if any: the Garden's gang by its member id, the crows by their picture, and anyone else dressed in a gang member's picture as that member (pure over its inputs). */

import type { Actor } from '../creatures/castList';
import { polish2On } from '../../polish2/polish2';
import { setOf } from '../../scenes/carnival/worlds/gangSets';
import { RIG_OF_GANG, type RigSpec } from './rigArt.data';
import { RIGGED_KINDS } from './rigged.data';

/** The painted picture (its file's name) a texture key stands for, however it is used; '' when it is none. */
export function pictureOf(key: string): string {
  return /^(?:visitor|carn_reg|surp_big)_(.+?)(?:_flung)?$/.exec(key)?.[1] ?? '';
}

/** The skeleton each painted picture stands for in `place`: one species, one body, whoever wears the picture (a set piece, a big bouncer, a critter in the hedge). */
export function specsByPicture(place: string): ReadonlyMap<string, RigSpec> {
  const out = new Map<string, RigSpec>();
  for (const m of setOf(place)?.members ?? []) {
    const spec = RIG_OF_GANG[m.id];
    if (spec && 'id' in m.art) out.set(m.art.id, spec);
  }
  return out;
}

/** Whether `key` is a big surprise in a picture one of `pictures`' skeletons stands for. */
export const isRiggedSurprise = (
  key: string,
  pictures: ReadonlyMap<string, RigSpec>,
  on: boolean = polish2On('surprises'),
): boolean => on && key.startsWith('surp_big_') && pictures.has(pictureOf(key));

export const NO_SPECS: ReadonlyMap<string, RigSpec> = new Map();

/** `gang`: whether the whole gang is rigged (`?rigall=0` leaves only the crows). `pictures`: `specsByPicture` of the place, or none. */
export function specOf(
  a: Pick<Actor, 'body' | 'boss'> & { readonly target: { readonly def: { readonly id: string } } | null },
  gang: boolean,
  picture = '',
  pictures: ReadonlyMap<string, RigSpec> = NO_SPECS,
): RigSpec | null {
  if (a.boss) return a.boss.spec;
  const own = a.target && gang ? RIG_OF_GANG[a.target.def.id] : undefined;
  if (own) return own;
  const crow = a.body && RIGGED_KINDS[a.body.id];
  if (crow) return crow;
  return (gang && picture !== '' && pictures.get(pictureOf(picture))) || null;
}
