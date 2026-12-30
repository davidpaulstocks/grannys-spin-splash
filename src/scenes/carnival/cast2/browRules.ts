/** How a struck member's brow is drawn (pure, unit-tested): flat and drooping once it has been soaked, as it was before otherwise. */

import { COVER_DEPTH } from '../../../r3d/diorama/occluder.data';
import { SOGGY } from './cast2.data';
import { guardActive } from './castGuard';

/** True once a member that takes more than one hit has been struck and is still standing. */
export const isSoggy = (t: { hits: number; maxHp: number; alive: boolean }): boolean =>
  t.alive && t.maxHp > 1 && t.hits > 0;

export function browSquash(t: { hits: number; maxHp: number; alive: boolean }): number {
  return guardActive() && isSoggy(t) ? SOGGY.browSquash : 1;
}

/** A member standing behind a bush or a trunk wears nothing: its marks would float over the leaves. */
export const behindCover = (depth: number): boolean => guardActive() && depth < COVER_DEPTH;
