/** The chest's prints turned to gold, for the golden chest: made the first time one stands. */

import type Phaser from 'phaser';

import { goldChestKey } from '../../scenes/carnival/clarity/propArt';
import { sheetKey } from './propRules';
import type { SheetId } from './props.data';
import { LID_MS, wearLid, wearTurn } from './propSeam';

const GOLD = '_gold';

/** Makes the golden copies of the chest's sheets that are printed; the same colour the golden painting has. */
function gildChest(scene: Phaser.Scene, gold: number): void {
  for (const id of ['chest', 'chest_open'] as const satisfies readonly SheetId[]) {
    const from = sheetKey(id);
    if (!scene.textures.exists(from) || scene.textures.exists(from + GOLD)) continue;
    const own = scene.textures.get(from);
    const tex = scene.textures.get(goldChestKey(scene, from, gold));
    for (const name of own.getFrameNames()) {
      const f = own.get(name);
      if (!tex.has(name)) tex.add(name, 0, f.cutX, f.cutY, f.cutWidth, f.cutHeight);
    }
  }
}

/** The golden chest `img` (its own picture `base`) turned by `turn`, -1 to 1. */
export function turnGold(img: Phaser.GameObjects.Image, base: string, gold: number, turn: number) {
  gildChest(img.scene, gold);
  wearTurn(img, goldChestKey(img.scene, base, gold), 'chest', turn, GOLD);
}

/** Its lid `ms` after it began to open. */
export function openGold(img: Phaser.GameObjects.Image, base: string, gold: number, ms: number) {
  if (!img.scene.textures.exists(base)) return;
  gildChest(img.scene, gold);
  wearLid(img, goldChestKey(img.scene, base, gold), ms / LID_MS, GOLD);
}
