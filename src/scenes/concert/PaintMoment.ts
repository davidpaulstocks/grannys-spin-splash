/**
 * The moment a new water paint is won (owner, 2026-12-18: "no idea what this rainbow spinner thing
 * on the screen is"): a big droplet of the new colour swells in the middle of the stage with a
 * burst of small ones and its name, the blaster's water is already that colour, and the droplet
 * then flies to the small paint button, which pops. That is how the button is explained.
 */

import type Phaser from 'phaser';

import { paintById } from '../../entities/waterParticle/paintLook';
import { LOW_POWER } from '../../config';
import { COLOUR_HEX } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';
import { dropKey } from './paintDrop';
import { DROP_RADIUS, MOMENT, PICKER_DEPTH } from './paint.data';

const SMALL_SHARE = 0.4;

/** Plays the moment for paint `id`; the droplet ends on `to` (the paint button's spot) and `onLand` is called as it arrives. */
export function playPaintMoment(
  scene: Phaser.Scene,
  id: string,
  to: { readonly x: number; readonly y: number },
  onLand: () => void,
): void {
  const from = { x: view.centreX, y: (view.top + view.bottom) / 2 };
  const depth = PICKER_DEPTH + 5;
  const big = scene.add.image(from.x, from.y, dropKey(scene, id, DROP_RADIUS)).setDepth(depth);
  big.setScale(0);
  const name = scene.add
    .text(
      from.x,
      from.y + DROP_RADIUS * MOMENT.bigScale * 1.2 + MOMENT.nameGap,
      paintById(id).name,
      textStyle('displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setDepth(depth)
    .setAlpha(0);
  const count = LOW_POWER ? MOMENT.lowPowerDrops : MOMENT.drops;
  const small = dropKey(scene, id, Math.round(DROP_RADIUS * SMALL_SHARE));
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const drop = scene.add.image(from.x, from.y, small).setDepth(depth).setAlpha(0);
    drop.setAngle((a * 180) / Math.PI + 90);
    scene.tweens.add({
      targets: drop,
      x: from.x + Math.cos(a) * MOMENT.burstReach,
      y: from.y + Math.sin(a) * MOMENT.burstReach,
      alpha: { from: 1, to: 0 },
      delay: MOMENT.swellMs * 0.6,
      duration: MOMENT.burstMs,
      ease: 'Quad.Out',
      onComplete: () => drop.destroy(),
    });
  }
  scene.tweens.add({
    targets: big,
    scale: MOMENT.bigScale,
    duration: MOMENT.swellMs,
    ease: EASE.bouncy,
  });
  scene.tweens.add({ targets: name, alpha: 1, duration: MOMENT.swellMs });
  scene.time.delayedCall(MOMENT.swellMs + MOMENT.holdMs, () => {
    scene.tweens.add({ targets: name, alpha: 0, duration: MOMENT.flyMs * 0.5 });
    scene.tweens.add({
      targets: big,
      x: to.x,
      y: to.y,
      scale: 1,
      duration: MOMENT.flyMs,
      ease: 'Quad.In',
      onComplete: () => {
        big.destroy();
        name.destroy();
        onLand();
      },
    });
  });
}
