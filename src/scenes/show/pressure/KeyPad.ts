/**
 * The desktop key cue: a SPACE keycap under the FIRE button that lights while Space is held. The
 * mouse or trackpad does all the aiming (keyboard aiming was removed: it was slow and unclear);
 * Space is the trigger, and holding it blasts over and over as if tapped. Shown only where touch
 * controls are not wanted. Baked keycap, no Graphics on screen.
 */

import Phaser from 'phaser';

import { usesTouchControls } from '../../../ui/touchControls';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import type { InputManager } from '../../../systems/InputManager';

const DEPTH = 390;

export interface KeyPadDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  /** Where the FIRE button is, for the SPACE keycap under it. */
  readonly fireAt: () => { readonly x: number; readonly y: number };
}

export class KeyPad {
  private readonly _cap: Phaser.GameObjects.Image;
  private readonly _label: Phaser.GameObjects.Text;
  private _shown = true;

  constructor(private readonly _d: KeyPadDeps) {
    const scene = _d.scene;
    bakeGraphics(scene, 'keycap-space', 56, (g) => {
      g.fillStyle(COLOUR.ink, 0.3).fillRoundedRect(-52, -14 + 4, 104, 28, 10);
      g.fillStyle(0xffffff, 1).fillRoundedRect(-52, -14, 104, 28, 10);
      g.lineStyle(3, COLOUR.ink, 1).strokeRoundedRect(-52, -14, 104, 28, 10);
    });
    this._cap = scene.add.image(0, 0, 'keycap-space').setScale(BAKED_SCALE).setDepth(DEPTH);
    this._label = scene.add
      .text(0, 0, 'SPACE', textStyle('caption', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  destroy(): void {
    this._d.scene.events.off(Phaser.Scenes.Events.UPDATE, this._update, this);
    this._cap.destroy();
    this._label.destroy();
  }

  private _update(): void {
    const d = this._d;
    const wanted = !usesTouchControls(d.scene.sys.game, d.input.isTouchAim());
    if (wanted !== this._shown) {
      this._shown = wanted;
      this._cap.setVisible(wanted);
      this._label.setVisible(wanted);
    }
    if (!wanted) return;
    const fire = d.fireAt();
    this._cap.setPosition(fire.x, fire.y + 80);
    this._label.setPosition(fire.x, fire.y + 80);
    if (d.input.isSpaceDown()) this._cap.setTint(COLOUR.sunnyGold);
    else this._cap.clearTint();
  }
}
