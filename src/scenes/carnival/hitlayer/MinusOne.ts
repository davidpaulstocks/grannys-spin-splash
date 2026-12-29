/** A "-1" that rises from the HUD heart that was just lost (one pooled Text per scene). */

import Phaser from 'phaser';

import { textStyle } from '../../../utils/typography';
import { MINUS } from './hitLayer.data';
import { heartLossOn } from './hitLayerRuntime';

const texts = new WeakMap<Phaser.Scene, Phaser.GameObjects.Text>();

/** Shows "-1" rising from (x, y), the lost heart's slot. */
export function minusOne(scene: Phaser.Scene, at: { x: number; y: number }): void {
  if (!heartLossOn()) return;
  let t = texts.get(scene);
  if (!t || !t.scene) {
    t = scene.add
      .text(0, 0, '-1', textStyle('displayXL', '#FF5A5A', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(MINUS.depth);
    texts.set(scene, t);
  }
  scene.tweens.killTweensOf(t);
  t.setVisible(true).setAlpha(1).setPosition(at.x, at.y).setScale(0.6);
  scene.tweens.add({
    targets: t,
    y: at.y + MINUS.risePx,
    scale: 1,
    alpha: 0,
    duration: MINUS.riseMs,
    ease: 'Quad.easeOut',
    onComplete: () => t?.setVisible(false),
  });
}
