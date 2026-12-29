/** Puts the 3D on a Carnival scene just built (`?r3d=1`, `?diorama=1`): nothing of it, three.js included, is fetched without its link. */

import type Phaser from 'phaser';

import { dioramaWanted } from '../../../r3d/diorama/dioramaFlag';
import { R3D_ON, r3dWanted } from '../../../r3d/r3dFlag';
import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { backstageDone } from './backstageGate';

/** The loading screen waits no longer than this for the launcher to be in Granny's hands, ms. */
const LIFT_CAP_MS = 1500;

/** Settles when the scene is as it will be seen: at once with no 3D, and never later than the cap. */
export function raise3d(scene: Phaser.Scene, placeId: string | undefined): Promise<unknown> {
  const stage = dioramaWanted(placeId);
  if (!(R3D_ON || TEST_LINKS_ENABLED) || !(r3dWanted() || stage)) return Promise.resolve();
  const up = backstageDone()
    .then(() => import('../../../r3d/carnival/R3dCarnivalHost'))
    .then(async (m) => {
      const launcher = m.attachR3d(scene);
      // The stage behind it after it, so both draw from the camera it has just moved.
      if (stage) (await import('../../../r3d/diorama/DioramaHost')).attachDiorama(scene);
      return launcher;
    });
  return Promise.race([up, new Promise((r) => window.setTimeout(r, LIFT_CAP_MS))]);
}
