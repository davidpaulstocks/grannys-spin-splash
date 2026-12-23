/** Test builds opened with `?ctlbtn=1` only: a small round corner button that cycles the control scheme and names it. */

import Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { keepPlaced, view } from '../../../utils/view';
import { hudBottom } from '../hud/hudLayout';
import { CTL } from './controls.data';
import { claim, unclaim } from './schemeTypes';
import { nextVariant, type CtlVariant } from './variant';

const KEY = 'ctl-switch';

export class CtlSwitch {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _zone: Phaser.GameObjects.Zone;
  private readonly _label: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    private readonly _current: () => CtlVariant,
    private readonly _set: (v: CtlVariant) => void,
  ) {
    const half = CTL.switchPx / 2 + 4;
    bakeGraphics(scene, KEY, half, (g) => {
      g.fillStyle(COLOUR.ink, 0.5).fillCircle(0, 0, half - 4);
      g.lineStyle(4, 0xffffff, 0.9).beginPath().arc(0, 0, 15, 0.4, 4.9).strokePath();
      g.fillStyle(0xffffff, 0.9).fillTriangle(9, -16, 21, -10, 10, -4);
    });
    this._img = scene.add.image(0, 0, KEY).setScale(BAKED_SCALE).setDepth(395).setAlpha(0.7);
    this._zone = scene.add.zone(0, 0, CTL.switchPx, CTL.switchPx).setDepth(395).setInteractive();
    this._label = scene.add
      .text(0, 0, '', textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(396)
      .setAlpha(0);
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      claim(p.id);
      const v = nextVariant(this._current());
      this._set(v);
      this.toast(v);
    });
    const up = (p: Phaser.Input.Pointer): void => unclaim(p.id);
    scene.input.on('pointerup', up);
    scene.input.on('pointerupoutside', up);
    keepPlaced(scene, () => {
      const x = view.left + CTL.switchEdgePx + CTL.switchPx / 2;
      // Under the HUD's cage, clear of it (`hud/hudLayout.ts`).
      const y = hudBottom(view) + CTL.switchEdgePx + CTL.switchPx / 2;
      this._img.setPosition(x, y);
      this._zone.setPosition(x, y);
      this._label.setPosition(view.centreX, view.top + 120);
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** Names the scheme for a moment. */
  toast(v: CtlVariant): void {
    this._label.setText(v.toUpperCase()).setAlpha(1);
    this._label.scene.tweens.killTweensOf(this._label);
    this._label.scene.tweens.add({ targets: this._label, alpha: 0, delay: 1100, duration: 400 });
  }

  destroy(): void {
    this._img.destroy();
    this._zone.destroy();
    this._label.destroy();
  }
}
