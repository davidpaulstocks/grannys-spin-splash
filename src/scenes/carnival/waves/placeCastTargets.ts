/** The target defs of each world's own big one and bouncer, and the wave themes made to use them. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { queuePicture } from '../../../utils/onDemandArt';
import type { TargetDef } from '../targets.data';
import { BIG_ONE_PICTURE, BOUNCY_PICTURE, bigOneId, bouncyId } from './placeCast.data';
import { gangTheme } from '../gang/gangRules';
import { gangFor } from '../gang/gangSwitch';
import type { WaveTheme } from './waveThemes.data';

/** The old big one's numbers (a giant that hovers), and the old third bouncer's (a baddie that bounces). */
const BIG = { size: 400, hp: 32, speed: 70, gold: 220 } as const;
const BOUNCER = { size: 140, speed: 250, gold: 22 } as const;

/** Never drawn from the plain pool (weight 0, minWave 99): only a wave's own theme throws them. */
export const PLACE_CAST_TARGETS: readonly TargetDef[] = [
  ...Object.entries(BIG_ONE_PICTURE).map(
    ([placeId, id]): TargetDef => ({
      id: bigOneId(placeId),
      art: { type: 'visitor', id },
      kind: 'giant',
      behaviour: 'hover',
      size: BIG.size,
      hp: BIG.hp,
      shield: 0,
      speed: BIG.speed,
      gold: BIG.gold,
      minWave: 99,
      weight: 0,
    }),
  ),
  ...Object.entries(BOUNCY_PICTURE).map(
    ([placeId, id]): TargetDef => ({
      id: bouncyId(placeId),
      art: { type: 'visitor', id },
      kind: 'baddie',
      behaviour: 'bounce',
      size: BOUNCER.size,
      hp: 1,
      shield: 0,
      speed: BOUNCER.speed,
      gold: BOUNCER.gold,
      minWave: 99,
      weight: 0,
    }),
  ),
];

/** `theme` as `placeId` plays it: its own big one leads the big-one wave, its own bouncer joins the bouncy bunch. */
export function themeForPlace(theme: WaveTheme, placeId: string): WaveTheme {
  const gang = gangTheme(theme, placeId);
  if (gang) return gang;
  if (theme.id === 'bigone' && BIG_ONE_PICTURE[placeId]) {
    const id = bigOneId(placeId);
    return { ...theme, icon: id, lead: id };
  }
  if (theme.id === 'bouncy' && BOUNCY_PICTURE[placeId])
    return { ...theme, pool: [...theme.pool, bouncyId(placeId)] };
  return theme;
}

/** Queues the two pictures of `placeId`'s own big one and bouncer. */
export function queuePlaceCastArt(scene: Phaser.Scene, placeId: string): void {
  // A place with a gang throws its gang in place of the old big one and bouncer (its pictures come behind the play: `queueGangArt`).
  if (gangFor(placeId)) return;
  for (const id of [BIG_ONE_PICTURE[placeId], BOUNCY_PICTURE[placeId]])
    if (id) queuePicture(scene, SPRITE_KEYS.visitor(id), SPRITE_KEYS.visitorPath(id));
}
