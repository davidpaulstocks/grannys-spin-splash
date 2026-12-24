/** The desktop hint's baked picture of a mouse: the left button lit (up) or lit and pressed (down). */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';

export const MOUSE_HINT_ART = { up: 'carn_mousehint_up', down: 'carn_mousehint_down' } as const;

const HALF = 34;
const W = 36;
const H = 54;

function draw(g: Phaser.GameObjects.Graphics, pressed: boolean): void {
  const x = -W / 2;
  const y = -H / 2;
  g.fillStyle(COLOUR.ink, 0.25);
  g.fillRoundedRect(x + 2, y + 3, W, H, 16);
  g.fillStyle(COLOUR.cloud, 1);
  g.fillRoundedRect(x, y, W, H, 16);
  // The left button, lit.
  g.fillStyle(pressed ? COLOUR.heatOrange : COLOUR.sunnyGold, 1);
  g.fillRoundedRect(x, y, W / 2, H * 0.42, { tl: 16, tr: 0, bl: 0, br: 0 });
  g.lineStyle(3, COLOUR.ink, 1);
  g.strokeRoundedRect(x, y, W, H, 16);
  g.lineBetween(0, y, 0, y + H * 0.42);
  g.lineBetween(x, y + H * 0.42, x + W, y + H * 0.42);
  if (pressed) {
    g.lineStyle(3, COLOUR.sunnyGold, 1);
    g.strokeCircle(-W / 4, y + H * 0.2, 11);
  }
}

/** Bakes both pictures once (a no-op when they exist). */
export function bakeMouseHintArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, MOUSE_HINT_ART.up, HALF, (g) => draw(g, false));
  bakeGraphics(scene, MOUSE_HINT_ART.down, HALF, (g) => draw(g, true));
}
