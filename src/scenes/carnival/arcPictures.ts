/**
 * The cage's painted layers and its three padlocks, sized for a cage `h` px tall (null images when the
 * pictures are not loaded). The padlocks wear the premium padlock's Dull picture (`goal/padlockPictures`)
 * once it is in, else the cage's own padlock picture (the one the Show and the Concert keep).
 */

import type Phaser from 'phaser';

import { turnCage } from '../../r3d/props3d/propSeam';
import { CAGE_PICTURES } from '../show/cageArt';
import { CAGE_ASPECT, PADLOCK_HEIGHT_SHARE, PADLOCK_X_SHARES } from './arc.data';
import { PADLOCK_ART } from './goal/padlockPictures';

type Img = Phaser.GameObjects.Image | null;

/** The two layers' own pictures, far and near (while they turn they wear a print of them: `turnCage`). */
export const CAGE_KEYS: string[] = CAGE_PICTURES.slice(0, 2).map((p) => p.key);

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
  const [back, front, lock] = CAGE_PICTURES;
  // The two painted layers make the cage; the old padlock picture is only a stand-in, fetched behind the play.
  const ok = [back, front].every((p) => !!p && scene.textures.exists(p.key));
  const mk = (key: string | undefined, d: number): Img =>
    ok && key ? scene.add.image(0, 0, key).setDepth(d).setVisible(false) : null;
  const b = mk(back?.key, depth.back);
  const f = mk(front?.key, depth.front);
  for (const img of [b, f]) img?.setDisplaySize(h * CAGE_ASPECT, h);
  const lockKey = [PADLOCK_ART.dull, lock?.key].find((k) => !!k && scene.textures.exists(k));
  const locks = PADLOCK_X_SHARES.map(() => {
    const l = mk(lockKey, depth.lock);
    l?.setDisplaySize(h * PADLOCK_HEIGHT_SHARE * (l.width / l.height), h * PADLOCK_HEIGHT_SHARE);
    return l;
  });
  return { back: b, front: f, locks };
}

/** Turns the two layers together as the cage hangs, and quickly while it shakes (`shake` px); `forward`: how far it stands forward (0 to 1). */
export function turnLayers(back: Img, front: Img, ageS: number, shake: number, forward: number) {
  turnCage([back, front], CAGE_KEYS, ageS, shake, forward);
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
    keys: CAGE_KEYS,
  };
}
