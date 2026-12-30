/** The Garden's cover without the 3D stage: the same bush, hedge and tree as flat pictures over the painted Garden, for every player the stage is not there for (or has left). */

import Phaser from 'phaser';

import { dioramaWanted } from '../../../r3d/diorama/dioramaFlag';
import { stageFor } from '../../../r3d/diorama/dioramaRules';
import type { Occluders } from '../../../r3d/diorama/Occluders';
import { MID, eyeDistance } from '../../../r3d/project';
import { view } from '../../../utils/view';
import { playBottom } from '../playArea';
import { PEEK_PLACE } from './peek.data';
import { peekOn } from './peekRules';

export function attachPeek(scene: Phaser.Scene): void {
  const place = (scene as unknown as { _placeId?: string })._placeId;
  if (place !== PEEK_PLACE || !peekOn()) return;
  let covers: Occluders | null = null;
  let asked = false;
  let gone = false;
  const e = Phaser.Scenes.Events;
  const tick = (_t: number, dt: number): void => {
    if (dioramaWanted(place)) return;
    if (!covers) {
      // Loaded on the first tick that wants it, so three.js is not in the main script (WP4): a player on the 3D stage never takes this path.
      if (!asked) {
        asked = true;
        void import('../../../r3d/diorama/Occluders').then(({ occludersFor }) => {
          if (!gone) covers = occludersFor(scene);
        });
      }
      return;
    }
    const d = eyeDistance(view.height);
    const s = stageFor(view.width, view.height, d, MID.y - playBottom());
    const cam = scene.cameras.main.midPoint;
    covers?.step(s, { x: cam.x - MID.x, y: MID.y - cam.y + s.eyeY, z: d }, dt);
  };
  scene.events.on(e.POST_UPDATE, tick);
  scene.events.once(e.SHUTDOWN, () => {
    scene.events.off(e.POST_UPDATE, tick);
    gone = true;
    covers?.destroy();
    covers = null;
  });
}
