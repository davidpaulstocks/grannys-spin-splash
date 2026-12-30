/** The skins of a button under glass: a lit face and the thin lip it sits on, baked once per size and colour. */

import type Phaser from 'phaser';

import { COLOUR, shade } from '../../utils/colour';
import { BAKED_SCALE } from '../../utils/bake';
import { BUTTON_GLASS as B, LOOKS, PLATE } from './glass.data';
import { bakeCanvas, bakePlate, css, paintGlass, roundPath, softShadow } from './glassPaint';

const rgb = (c: number): readonly [number, number, number] => [
  (c >> 16) & 255,
  (c >> 8) & 255,
  c & 255,
];

/** The face and the lip of a button `w` by `h` (a circle when they are equal) in `colour`. */
export function buttonSkin(
  scene: Phaser.Scene,
  w: number,
  h: number,
  colour: number,
): { lip: Phaser.GameObjects.Image; face: Phaser.GameObjects.Image } {
  const m = PLATE.marginPx * 2;
  const id = `${colour.toString(16)}:${Math.round(w)}x${Math.round(h)}`;
  const path = (c: CanvasRenderingContext2D, inset: number, dy: number): void =>
    roundPath(c, -w / 2 + inset, -h / 2 + inset + dy, w - inset * 2, h - inset * 2, h / 2 - inset);
  const lip = bakeCanvas(scene, `glass:lip:${id}`, w + m, h + m + B.lipPx * 2, (c, density) => {
    softShadow(c, () => path(c, 0, B.lipPx), 0.4, density);
    path(c, 0, B.lipPx);
    c.fillStyle = css(rgb(shade(colour, B.lipShade)), 1);
    c.fill();
  });
  const face = bakeCanvas(scene, `glass:face:${id}`, w + 4, h + 4, (c) => {
    path(c, 0, 0);
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, css(rgb(shade(colour, B.faceTop)), 1));
    g.addColorStop(1, css(rgb(shade(colour, B.faceBottom)), 1));
    c.fillStyle = g;
    c.fill();
    paintGlass(c, (inset) => path(c, inset, 0), h, {
      ...LOOKS.light,
      top: 0,
      bottom: 0,
      sheen: 0.22,
      edge: [0.95, 0.25, 0.1],
    });
  });
  return {
    lip: scene.add.image(0, 0, lip).setScale(BAKED_SCALE),
    face: scene.add.image(0, 0, face).setScale(BAKED_SCALE),
  };
}

/** A round button of dark glass (its icon is Cloud). */
export function roundGlass(scene: Phaser.Scene, diameter: number): Phaser.GameObjects.Image {
  return scene.add
    .image(0, 0, bakePlate(scene, 'dark', diameter, diameter, diameter / 2))
    .setScale(BAKED_SCALE);
}

/** What is written or drawn on a round glass button. */
export const ON_GLASS = COLOUR.cloud;
