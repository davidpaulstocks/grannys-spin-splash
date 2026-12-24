/**
 * The ring round Granny's hands while a launcher is lent: twelve gold pips, one going out each second, a
 * gold glow behind her hands (left out on a light device), the last seconds blinking. Baked pictures only
 * (`carnivalArt`); nothing is drawn per frame.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { LEND, LEND_RING } from './lend.data';
import { pipsLit } from './lendRules';

export class LendRing {
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _glow: Phaser.GameObjects.Image | null;
  private _age = 0;

  constructor(_scene: Phaser.Scene) {
    for (let i = 0; i < LEND_RING.pips; i++) {
      this._pips.push(
        _scene.add
          .image(0, 0, ART.spark)
          .setDepth(LEND_RING.depth + 1)
          .setTint(COLOUR.sunnyGold)
          .setScale(LEND_RING.pipScale)
          .setVisible(false),
      );
    }
    this._glow = lightFx()
      ? null
      : _scene.add
          .image(0, 0, ART.glow)
          .setDepth(LEND_RING.depth)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(COLOUR.sunnyGold)
          .setAlpha(LEND_RING.glowAlpha)
          .setVisible(false);
  }

  /** Each frame: round (x, y) with `leftMs` of the loan left (0 hides it). */
  update(dtMs: number, x: number, y: number, leftMs: number): void {
    this._age += dtMs / 1000;
    const on = leftMs > 0;
    const lit = pipsLit(leftMs, LEND_RING.pips, LEND.ms);
    const blink = leftMs < LEND_RING.blinkFromS * 1000 && Math.sin(this._age * 18) < 0;
    const r = view.portrait ? LEND_RING.radiusPortraitPx : LEND_RING.radiusPx;
    this._pips.forEach((p, i) => {
      const a = -Math.PI / 2 + (i / LEND_RING.pips) * Math.PI * 2 + this._age * 0.6;
      p.setPosition(x + Math.cos(a) * r, y + Math.sin(a) * r);
      p.setVisible(on && i < lit && !blink);
    });
    const breathe = 1 + 0.12 * Math.sin(this._age * 6);
    this._glow
      ?.setVisible(on)
      .setPosition(x, y)
      .setScale(BAKED_SCALE * LEND_RING.glowScale * breathe);
  }

  destroy(): void {
    for (const p of this._pips) p.destroy();
    this._glow?.destroy();
  }
}
