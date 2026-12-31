/**
 * Granny's jet, fetched ahead of everything else the wheel draws, so it is in before the map opens. It has
 * no stand-in: until the picture is in, nothing flies.
 */

import type Phaser from 'phaser';

import { addPictureDecoded } from '../../../utils/decodeAhead';
import { queuePicture } from '../../../utils/onDemandArt';
import { WHEEL_PICTURES } from './wheel.data';

/** Fetches the jet's picture and the pointer's now if they are not in (safe to call again: a picture already in or on its way is left alone). */
export function fetchJet(scene: Phaser.Scene): void {
  for (const p of [WHEEL_PICTURES.jet, WHEEL_PICTURES.pointer])
    addPictureDecoded(scene, p.key, p.path, () => {
      queuePicture(scene, p.key, p.path);
      if (!scene.load.isLoading()) scene.load.start();
    });
}
