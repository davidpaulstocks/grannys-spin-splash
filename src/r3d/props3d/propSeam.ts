/**
 * What the cage and the chest ask as they move: "turn me this far", "open my lid this far". While the props
 * stand printed (`Props3d`) the picture wears the print of that turn; otherwise it goes on wearing its own.
 * Every print is on the painting's own canvas, so nothing moves or changes size. Light: no 3D is loaded here.
 */

import type Phaser from 'phaser';

import { LID, type SheetId } from './props.data';
import { lidName, sheetKey, swayOf, turnName } from './propRules';

type Img = Phaser.GameObjects.Image;

let up = false;
/** The props stand printed (true), or have been put away with their stage. */
export const setPropsUp = (on: boolean): void => void (up = on);

/** True when a chest's lid can swing open on its hinge (its prints are in). */
export function lidSwings(scene: Phaser.Scene): boolean {
  const key = sheetKey('chest_open');
  return up && scene.textures.exists(key) && scene.textures.get(key).has(lidName(0));
}

function wear(img: Img, base: string, sheet: string, name: string): boolean {
  const { textures } = img.scene;
  const has = up && textures.exists(sheet) && textures.get(sheet).has(name);
  const [key, frame] = has ? [sheet, name] : [base, '__BASE'];
  if (img.texture.key !== key || img.frame.name !== frame)
    img.setTexture(key, has ? name : undefined);
  return has;
}

/** Turns `img` (whose own picture is `base`) by `turn`, -1 to 1 of its reach; false when it has no print. */
export function wearTurn(img: Img, base: string, id: SheetId, turn: number, gold = ''): boolean {
  return wear(img, base, sheetKey(id) + gold, turnName(turn));
}

/** Opens a chest's lid: `k` 0 (ajar) to 1 (open, its own picture `base`). */
export function wearLid(img: Img, base: string, k: number, gold = ''): boolean {
  return wear(img, base, sheetKey('chest_open') + gold, lidName(k));
}

/** The cage's two layers turned together: a slow swing on its ring, and a quick one while it is shaken. */
export function turnCage(
  layers: readonly (Img | null)[],
  keys: readonly string[],
  ageS: number,
  shakePx: number,
  forward: number,
): void {
  const turn = swayOf(ageS, shakePx, forward);
  layers.forEach((img, i) => {
    if (img) wearTurn(img, keys[i] ?? '', i === 0 ? 'cage_back' : 'cage_front', turn);
  });
}

/** How long a lid takes to swing open, ms. */
export const LID_MS = LID.ms;
