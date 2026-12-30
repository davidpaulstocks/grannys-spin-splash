/** The picture of the two golden runners (the fence pigeon, the chest bunny): the painted old twin, or in a gang place a gilded gang member (a Crowling on the fence, a Loot Rat with the chest). */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import type { VisitorId } from '../../../entities/visitor/visitor.types';
import { stillOfPicture, toGild } from '../../../r3d/creatures/portraits/stillSeam';
import { goldenKey } from '../golden/goldenPictures';
import { goldenCopy } from '../golden/goldenArt';
import { regularKey } from '../regulars';
import { cast2For } from './castGuard';

type Runner = 'pigeon' | 'bunny';

const OLD: Readonly<Record<Runner, string>> = {
  pigeon: goldenKey('pigeon'),
  bunny: goldenKey('dust_bunny'),
};

const GANG_SOURCE: Readonly<Record<Runner, string>> = {
  pigeon: regularKey('crow_dive'),
  bunny: SPRITE_KEYS.visitor('raccoon' as VisitorId),
};

/** The texture key the runner wears; '' when it is not ready yet (the caller waits, as it does for a picture still loading). */
export function runnerKey(scene: Phaser.Scene, placeId: string, which: Runner): string {
  if (!cast2For(placeId)) return OLD[which];
  const s = stillOfPicture(GANG_SOURCE[which], 'still');
  if (s === 'late') return '';
  const own = toGild(s);
  return (own ? goldenCopy(scene, own.key, own.frame) : goldenCopy(scene, GANG_SOURCE[which])) ?? '';
}
