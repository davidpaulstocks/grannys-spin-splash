/** The button's body as it was before glass (`?glassui=0`): a flat face with an Ink outline on a darker lip. */

import type Phaser from 'phaser';

import { COLOUR, shade } from '../utils/colour';
import { pillRadius } from '../utils/math';

export const OUTLINE_PX = 4;
export const SHADOW_ALPHA = 0.2;
export const SHADOW_DROP = 6;
export const HIGHLIGHT_ALPHA = 0.28;
const HIGHLIGHT_INSET = 7;
const HIGHLIGHT_HEIGHT_FRACTION = 0.4;

export interface ButtonBody {
  /** The shadow and the lip underneath. */
  readonly lip: Phaser.GameObjects.GameObject;
  /** The face that is pushed down. */
  readonly face: Phaser.GameObjects.GameObject;
}

/** A face `width` by `height` in `colour` on a lip `lip` px deep, shaded by `lipShade`. */
export function classicBody(
  scene: Phaser.Scene,
  width: number,
  height: number,
  colour: number,
  lip: number,
  lipShade: number,
): ButtonBody {
  const radius = pillRadius(width, height);
  const left = -width / 2;
  const top = -height / 2;
  const base = scene.add.graphics();
  base.fillStyle(COLOUR.ink, SHADOW_ALPHA);
  base.fillRoundedRect(left, top + lip + SHADOW_DROP, width, height, radius);
  base.fillStyle(shade(colour, lipShade), 1);
  base.fillRoundedRect(left, top + lip, width, height, radius);
  base.lineStyle(OUTLINE_PX, COLOUR.ink, 1);
  base.strokeRoundedRect(left, top + lip, width, height, radius);

  const face = scene.add.graphics();
  face.fillStyle(colour, 1);
  face.fillRoundedRect(left, top, width, height, radius);
  const highlight = height * HIGHLIGHT_HEIGHT_FRACTION;
  face.fillStyle(0xffffff, HIGHLIGHT_ALPHA);
  face.fillRoundedRect(
    left + HIGHLIGHT_INSET,
    top + HIGHLIGHT_INSET,
    width - HIGHLIGHT_INSET * 2,
    highlight,
    pillRadius(width - HIGHLIGHT_INSET * 2, highlight),
  );
  face.lineStyle(OUTLINE_PX, COLOUR.ink, 1);
  face.strokeRoundedRect(left, top, width, height, radius);
  return { lip: base, face };
}
