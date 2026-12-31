/** Puts the 3D on a Carnival scene just built (`?r3d=1`, `?diorama=1`): nothing of it, three.js included, is fetched without its link. */

import type Phaser from 'phaser';

import { liftWaitMs } from '../../../phone1/phoneWait';
import { dioramaWanted } from '../../../r3d/diorama/dioramaFlag';
import { holdBodies, releaseBodies } from '../../../r3d/creatures/PendingBodies';
import { r3dAvailable, r3dWanted } from '../../../r3d/r3dFlag';
import { world3dOn } from '../../../r3d/world3d/world3dArm';
import { r3dLate } from '../../../r3d/world3d/world3dFunnel';
import { LOOK_CEILING_MS } from '../../../looklock/lookLock.data';
import { beginLook, lookLockOn, settleLook, whenLookReady } from '../../../looklock/lookLock';
import { curtainOver } from '../../../worldflash/curtainDoor';
import { allPainted } from '../../../slowfight/lookHold';
import { backstageDone } from './backstageGate';

/** The loading screen waits no longer than this for the launcher to be in Granny's hands, ms. */
const LIFT_CAP_MS = 1500;

/**
 * Settles when the scene is as it will be seen: at once with no 3D, and never later than the cap. With the look lock the cap is the
 * ceiling (6 s): the curtain stays up until the stage is drawn and its first bodies stand, and a world that is not ready by then
 * starts in the painted look and stays there; without it, the old short cap and a stage that arrives whenever it is ready.
 */
export function raise3d(scene: Phaser.Scene, placeId: string | undefined): Promise<unknown> {
  const mine = beginLook(); // the world's look is decided now, under the curtain (and what a slow phone was owed for it is taken)
  const stage = dioramaWanted(placeId);
  curtainOver(scene);
  if (!r3dAvailable() || !(r3dWanted() || stage)) return Promise.resolve();
  if (allPainted(stage)) {
    settleLook('painted', mine);
    return Promise.resolve();
  }
  const lock = lookLockOn();
  // The creatures' pictures stay out of sight until their bodies stand: no sticker, then a model.
  if (stage) holdBodies(scene);
  const up = backstageDone()
    .then(() => import('../../../r3d/carnival/R3dCarnivalHost'))
    .then(async (m) => {
      const launcher = m.attachR3d(scene);
      // The stage behind it after it, so both draw from the camera it has just moved.
      if (stage) (await import('../../../r3d/diorama/DioramaHost')).attachDiorama(scene);
      return launcher;
    });
  // `late`: the scene went on without it (the cap came first); a player dealt the arm is counted when it shows late.
  let late = false;
  void up.then(() => world3dOn() && late && r3dLate()).catch(() => stage && releaseBodies(scene));
  if (lock) {
    const ready = Promise.all([up, stage ? whenLookReady() : undefined]).then(
      () => settleLook('stage', mine),
      () => settleLook('painted', mine),
    );
    let timer = 0;
    const ceiling = new Promise((r) => {
      timer = window.setTimeout(() => {
        settleLook('painted', mine); // ignored when the world is already decided
        r(undefined);
      }, LOOK_CEILING_MS);
    });
    return Promise.race([ready, ceiling]).finally(() => {
      window.clearTimeout(timer);
      releaseBodies(scene);
    });
  }
  return Promise.race([
    up,
    new Promise((r) =>
      window.setTimeout(() => {
        late = true;
        r(undefined);
      }, liftWaitMs(LIFT_CAP_MS)),
    ),
  ]);
}
