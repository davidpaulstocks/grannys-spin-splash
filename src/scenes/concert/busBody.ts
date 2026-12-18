/** The bus on the overlay: the painted one alone, or the drawn stand-in with Granny and the newest freed bandleaders on its roof. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { bandleaderFor } from '../../entities/bandleader/bandleader.data';
import { DEFAULT_GRANNY_ID } from '../../entities/granny/granny.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import type { SaveData } from '../../types/save';
import { BUS, BUS_DEPTH } from './bus.data';
import { busIsDrawn, busKey } from './busArt';
import { isComplete } from './concertState';

/** The bus: the painted one alone, or the drawn stand-in with Granny and the newest helpers on its roof. */
export function buildBus(
  scene: Phaser.Scene,
  save: SaveData,
  x: number,
  y: number,
): Phaser.GameObjects.Container {
  const body = scene.add.image(0, 0, busKey(scene));
  body.setScale(BUS.width / body.width);
  const riders: Phaser.GameObjects.Image[] = [];
  if (busIsDrawn(scene)) {
    const roof = -BUS.height / 2 + BUS.roofInset;
    const freed = MAP_PLACES.filter((p) => isComplete(save, p.id))
      .map((p) => bandleaderFor(p.id)?.spriteKey)
      .filter((k): k is string => k !== undefined && scene.textures.exists(k))
      .slice(-BUS.helpersMax)
      .reverse();
    freed.forEach((key, i) => {
      const helper = scene.add.image(BUS.helperX - i * BUS.helperGap, roof, key).setOrigin(0.5, 1);
      riders.push(helper.setScale(BUS.helperHeight / helper.height));
    });
    const chosen = SPRITE_KEYS.grannyPose(save.selectedGrannyId, 'front');
    const pose = scene.textures.exists(chosen)
      ? chosen
      : SPRITE_KEYS.grannyPose(DEFAULT_GRANNY_ID, 'front');
    if (scene.textures.exists(pose)) {
      const granny = scene.add.image(BUS.grannyX, roof, pose).setOrigin(0.5, 1);
      riders.push(granny.setScale(BUS.grannyHeight / granny.height));
    }
  }
  const bus = scene.add.container(x, y, [...riders, body]).setDepth(BUS_DEPTH.bus);
  scene.tweens.add({
    targets: [body, ...riders],
    y: `-=${BUS.bobPx}`,
    duration: BUS.bobMs,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
  return bus;
}
