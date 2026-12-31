/** A peg flies off the villain, once per health stage. */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import { ART } from '../carnivalArt';
import type { CarnivalTarget } from '../CarnivalTarget';

/** Peg `n` leaves `t`: to the right for an even one, to the left for an odd one. */
export function pegOff(
  scene: Phaser.Scene,
  fx: CarnivalFx,
  t: CarnivalTarget,
  n: number,
  look: { readonly depth: number; readonly lifeMs: number },
): void {
  const side = n % 2 === 0 ? 1 : -1;
  const peg = scene.add
    .image(t.x + side * t.size * 0.28, t.y - t.size * 0.4, ART.peg)
    .setDepth(look.depth);
  scene.tweens.add({
    targets: peg,
    x: peg.x + side * 260,
    y: peg.y + 340,
    angle: side * 540,
    alpha: 0,
    duration: look.lifeMs,
    ease: 'Quad.easeIn',
    onComplete: () => peg.destroy(),
  });
  fx.ring(peg.x, peg.y, 1.4, COLOUR.sunnyGold);
  fx.kick();
}
