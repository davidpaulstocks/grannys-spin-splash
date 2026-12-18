/**
 * The Concert's painted UI pieces (public/sprites/ui/concert/, cut by tools/cut-ui.py): buy-button faces,
 * the ghost-seat ring, the rewarded chip, the gramophone and its offer card, the prize chest and the
 * padlocks. They load with the Concert (about 200 KB) and every user of one keeps its drawn, baked
 * stand-in for a picture that is not loaded: text and numbers stay code-drawn over them.
 */

import Phaser from 'phaser';

import { queueCoinArt } from '../../ui/coinArt';

/** The picture names, as cut. */
export type UiName =
  | 'buy_ready'
  | 'buy_saving'
  | 'buy_locked'
  | 'price_plate'
  | 'close'
  | 'pause_round'
  | 'ghost_ring'
  | 'clapper'
  | 'gramophone'
  | 'offer_card'
  | 'record'
  | 'chest_prize'
  | 'lock_closed'
  | 'lock_cracked'
  | 'lock_open';

const NAMES: readonly UiName[] = [
  'buy_ready',
  'buy_saving',
  'buy_locked',
  'clapper',
  'gramophone',
  'offer_card',
  'record',
  'chest_prize',
  'lock_closed',
  'lock_open',
];

/** A face's corners, in the picture's own pixels, kept whole when the face is stretched. */
export const FACE_INSET = 80;

/** The texture key of a UI picture. */
export function uiTextureKey(name: UiName): string {
  return `concert-ui-${name}`;
}

/** Queues every picture not yet loaded; call from a scene's preload. */
export function queueUiArt(scene: Phaser.Scene): void {
  queueCoinArt(scene);
  for (const name of NAMES) {
    const key = uiTextureKey(name);
    if (!scene.textures.exists(key)) scene.load.image(key, `sprites/ui/concert/${name}.webp`);
  }
}

/** The picture's texture key when it is loaded, else null (the caller then draws its stand-in). */
export function uiKey(scene: Phaser.Scene, name: UiName): string | null {
  const key = uiTextureKey(name);
  return scene.textures.exists(key) ? key : null;
}

/** A painted face stretched to `width` by `height` with its corners kept, or null when not loaded. */
export function paintedFace(
  scene: Phaser.Scene,
  name: UiName,
  width: number,
  height: number,
): Phaser.GameObjects.NineSlice | null {
  const key = uiKey(scene, name);
  if (!key) return null;
  const k = height / scene.textures.getFrame(key).height;
  const face = scene.add.nineslice(
    0,
    0,
    key,
    undefined,
    width / k,
    height / k,
    FACE_INSET,
    FACE_INSET,
    FACE_INSET,
    FACE_INSET,
  );
  return face.setScale(k);
}

/** A painted picture scaled to fit inside `box` by `box` (keeping its shape), or null when not loaded. */
export function paintedFit(
  scene: Phaser.Scene,
  name: UiName,
  box: number,
): Phaser.GameObjects.Image | null {
  const key = uiKey(scene, name);
  if (!key) return null;
  const image = scene.add.image(0, 0, key);
  return image.setScale(box / Math.max(image.width, image.height));
}
