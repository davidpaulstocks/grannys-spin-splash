/** Which three of a world's gang pop up beside its card: the first of each kind of trouble whose picture is already in. None at all is fine: a picture is never waited for. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../../assets/keys';
import type { VisitorId } from '../../../../entities/visitor/visitor.types';
import type { GangMember, GangRole } from '../../gang/gang.data';
import { regularKey } from '../../regulars';
import { setOf } from '../../worlds/gangSets';

/** The parts a world's three are cast from, best first. */
const CAST: readonly GangRole[] = [
  'bruiser',
  'thief',
  'flyer',
  'fodder',
  'miniboss',
  'sneak',
  'shooter',
  'carrier',
];

export const gangKey = (m: GangMember): string =>
  m.art.type === 'regular' ? regularKey(m.art.id) : SPRITE_KEYS.visitor(m.art.id as VisitorId);

/** Up to `n` different pictures from `members` that are `ready`, no two of the same role while others are to be had. */
export function pickGang(
  members: readonly GangMember[],
  ready: (key: string) => boolean,
  n = 3,
): string[] {
  const out: string[] = [];
  const take = (m: GangMember | undefined): void => {
    const key = m && gangKey(m);
    if (key && out.length < n && !out.includes(key)) out.push(key);
  };
  const here = members.filter((m) => ready(gangKey(m)));
  for (const role of CAST) take(here.find((m) => m.role === role));
  for (const m of here) take(m);
  return out;
}

/** The pictures to show for `placeId` (its pack may not be in: then none). */
export const gangPictures = (scene: Phaser.Scene, placeId: string): string[] =>
  pickGang(setOf(placeId)?.members ?? [], (k) => scene.textures.exists(k));
