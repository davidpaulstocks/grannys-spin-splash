/** The cage's painted layers and its three padlocks, sized for a cage `h` px tall (null images when the pictures are not loaded). */

import type Phaser from 'phaser';

import { CAGE_PICTURES } from '../show/cageArt';
import { CAGE_ASPECT, PADLOCK_ASPECT, PADLOCK_HEIGHT_SHARE, PADLOCK_X_SHARES } from './arc.data';

type Img = Phaser.GameObjects.Image | null;

export interface CageParts {
  readonly back: Img;
  readonly front: Img;
  readonly locks: Img[];
}

export function buildCagePictures(
  scene: Phaser.Scene,
  h: number,
  depth: { back: number; front: number; lock: number },
): CageParts {
  const ok = CAGE_PICTURES.every((p) => scene.textures.exists(p.key));
  const [back, front, lock] = CAGE_PICTURES;
  const mk = (key: string | undefined, d: number): Img =>
    ok && key ? scene.add.image(0, 0, key).setDepth(d).setVisible(false) : null;
  const b = mk(back?.key, depth.back);
  const f = mk(front?.key, depth.front);
  for (const img of [b, f]) img?.setDisplaySize(h * CAGE_ASPECT, h);
  const locks = PADLOCK_X_SHARES.map(() => {
    const l = mk(lock?.key, depth.lock);
    l?.setDisplaySize(h * PADLOCK_HEIGHT_SHARE * PADLOCK_ASPECT, h * PADLOCK_HEIGHT_SHARE);
    return l;
  });
  return { back: b, front: f, locks };
}

/** The cage's box and layer keys, for the rig's shatter (null with no painted cage). */
export function cageBoxOf(
  back: Img,
  front: Img,
  h: number,
  m: number,
): { x: number; footY: number; w: number; h: number; keys: string[] } | null {
  if (!back || !front) return null;
  return {
    x: back.x,
    footY: back.y + (h * m) / 2,
    w: h * CAGE_ASPECT * m,
    h: h * m,
    keys: [back.texture.key, front.texture.key],
  };
}
