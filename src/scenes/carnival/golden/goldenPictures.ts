/**
 * The painted golden creatures: a small registry from a creature's picture to its painted golden twin
 * (public/sprites/golden/<kind>.webp, cut by tools/cut-golden.py), fetched on demand shortly before the
 * first golden creature is due and used in place of the baked gold tint. A creature with no twin, a
 * twin that did not load, or `GOLDEN_PAINTED_ON = false` keeps the tint (`goldenCopy`).
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { loadPictures } from '../../../utils/onDemandArt';
import { regularKey } from '../regulars';
import { GOLDEN_PAINTED_ON } from './golden.data';

/** The kinds that have a painted golden twin (keep in step with IDS in tools/cut-golden.py). */
const PAINTED: readonly { readonly texture: string; readonly kind: string }[] = [
  { texture: SPRITE_KEYS.visitor('rubber_duck'), kind: 'rubber_duck' },
  { texture: SPRITE_KEYS.visitor('cupcake'), kind: 'cupcake' },
  { texture: SPRITE_KEYS.visitor('balloons'), kind: 'balloons' },
  { texture: SPRITE_KEYS.visitor('seagull'), kind: 'seagull' },
  { texture: SPRITE_KEYS.visitor('pigeon'), kind: 'pigeon' },
  { texture: regularKey('dust_bunny'), kind: 'dust_bunny' },
];

export const goldenKey = (kind: string): string => `golden_painted_${kind}`;
const goldenPath = (kind: string): string => `sprites/golden/${kind}.webp`;

/** The painted golden twin's kind for a creature picture, or null. */
export function paintedKindOf(textureKey: string): string | null {
  if (!GOLDEN_PAINTED_ON) return null;
  return PAINTED.find((p) => p.texture === textureKey)?.kind ?? null;
}

/** Fetches the painted pictures now (nothing is fetched when they are in already or the switch is off). */
export function loadGoldenPictures(scene: Phaser.Scene): void {
  if (!GOLDEN_PAINTED_ON) return;
  loadPictures(
    scene,
    PAINTED.map((p) => ({ key: goldenKey(p.kind), path: goldenPath(p.kind) })),
    () => undefined,
  );
}

/** The texture key of the painted golden twin of `textureKey` when it is loaded, else null. */
export function paintedGoldenFor(scene: Phaser.Scene, textureKey: string): string | null {
  const kind = paintedKindOf(textureKey);
  if (!kind) return null;
  const key = goldenKey(kind);
  return scene.textures.exists(key) ? key : null;
}
