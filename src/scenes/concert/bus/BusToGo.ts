/** The "N more" pill at the top of the ride: a chest and the number of places still to free before the next big prize. */

import type Phaser from 'phaser';

import { COLOUR_HEX } from '../../../utils/colour';
import { addBaked } from '../../../utils/bake';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { BUS_DEPTH, TO_GO_PILL } from '../bus.data';
import { BUS_ART, chestKey } from '../busArt';

/** The chest's pulse when one padlock is left, as a multiple of its size. */
const ONE_MORE_PULSE = 1.18;

export class BusToGo {
  private _parts: Phaser.GameObjects.GameObject[] = [];

  constructor(private readonly _scene: Phaser.Scene) {}

  /** Shows the pill for `toGo` places (nothing when 0), the chest popping in. */
  show(toGo: number): void {
    this.hide();
    if (toGo <= 0) return;
    const scene = this._scene;
    const x = view.centreX;
    const y = view.top + TO_GO_PILL.fromTop;
    const plate = addBaked(scene, BUS_ART.pill).setPosition(x, y).setDepth(BUS_DEPTH.pill);
    const chest = scene.add
      .image(x - TO_GO_PILL.width / 4, y, chestKey(scene, false))
      .setDepth(BUS_DEPTH.pill);
    chest.setScale(TO_GO_PILL.chestHeight / chest.height);
    const count = scene.add
      .text(
        x + TO_GO_PILL.width / 5,
        y,
        String(toGo),
        textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(BUS_DEPTH.pill);
    this._parts = [plate, chest, count];
    scene.tweens.add({
      targets: chest,
      scale: { from: chest.scaleX * TO_GO_PILL.pop, to: chest.scaleX },
      duration: 260,
      ease: EASE.bouncy,
      onComplete: () => {
        // One more to go: the chest keeps pulsing, so the pill reads as "nearly there".
        if (toGo !== 1) return;
        scene.tweens.add({
          targets: chest,
          scale: chest.scaleX * ONE_MORE_PULSE,
          duration: 320,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.InOut',
        });
      },
    });
  }

  /** Takes the pill away. */
  hide(): void {
    for (const part of this._parts) part.destroy();
    this._parts = [];
  }
}
