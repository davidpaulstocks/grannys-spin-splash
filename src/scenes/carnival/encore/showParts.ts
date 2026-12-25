/** Small parts of the Encore's show: what a note may pop, and a face flying home into the band strip. */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { CarnivalTarget } from '../CarnivalTarget';
import { SHOW } from './encore.data';
import { stripFaces } from './stripFaces';

/** A note pops only a live creature: never the boss, a shielded one, a singer or one already leaving. */
export function poppable(c: CarnivalTarget): boolean {
  return (
    c.state === 'live' && !c.isBoss && c.shield <= 0 && c.def.kind !== 'singer' && !c.m.leaving
  );
}

/** Face `i` (of place `id`, on show at `spot`) flies back into its place in the strip and fades. */
export function flyHome(
  scene: Phaser.Scene,
  box: Phaser.GameObjects.Container,
  id: string,
  spot: { x: number; y: number; size: number },
  i: number,
): void {
  box.setData('back', true);
  const to = stripFaces()?.faceOf(id) ?? { x: spot.x, y: view.bottom + spot.size, size: 30 };
  scene.tweens.add({
    targets: box,
    x: to.x,
    y: to.y,
    scale: Math.max(0.15, to.size / spot.size),
    alpha: 0.4,
    delay: i * 60,
    duration: SHOW.backMs,
    ease: 'Back.In',
  });
}
