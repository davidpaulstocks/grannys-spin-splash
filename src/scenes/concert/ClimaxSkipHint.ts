/** The small skip-forward pictogram at the bottom centre while the climax can be skipped. */

import Phaser from 'phaser';

import { drawSkipIcon } from '../../ui/icons';
import { addBaked, BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { SKIP_HINT } from './padlock.data';

const KEY = 'climax-skip-hint';

export class ClimaxSkipHint {
  private readonly _icon: Phaser.GameObjects.Image;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeGraphics(_scene, KEY, SKIP_HINT.half, (g) => {
      g.fillStyle(COLOUR.ink, 0.55).fillCircle(0, 0, SKIP_HINT.half - 2);
      g.lineStyle(3, COLOUR.cloud, 0.9).strokeCircle(0, 0, SKIP_HINT.half - 3);
      drawSkipIcon(g, SKIP_HINT.half, COLOUR.cloud);
    });
    this._icon = addBaked(_scene, KEY)
      .setDepth(SKIP_HINT.depth)
      .setPosition(view.centreX, view.bottom - SKIP_HINT.fromBottom)
      .setAlpha(0)
      .setVisible(false);
  }

  /** Shows the icon with a small fade and a gentle pulse. */
  show(): void {
    if (this._icon.visible || !this._icon.scene) return;
    this._icon.setVisible(true);
    this._scene.tweens.add({ targets: this._icon, alpha: 0.9, duration: 180 });
    this._scene.tweens.add({
      targets: this._icon,
      scale: BAKED_SCALE * 1.12,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  }

  /** Removes the icon. */
  destroy(): void {
    if (!this._icon.scene) return;
    this._scene.tweens.killTweensOf(this._icon);
    this._icon.destroy();
  }
}
