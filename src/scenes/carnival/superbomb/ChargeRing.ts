/** The charge ring on the power meter: a gold ring that fills round the knob while a full pull is held, then glows and beats when charged. Twenty baked frames and one image; nothing drawn per frame. */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { bigOn } from '../bigcharge/bigRules';
import { SUPER } from './superbomb.data';
import { ringFrame } from './superRules';

const key = (i: number): string => `${SUPER.ringKey}_${i}`;
const R = SUPER.ringRadiusPx;
const HALF = R + SUPER.ringStrokePx;

export class ChargeRing {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, depth: number) {
    for (let i = 0; i <= SUPER.ringSteps; i++) {
      bakeGraphicsRect(scene, key(i), HALF + 2, HALF + 2, (g) => {
        g.lineStyle(SUPER.ringStrokePx + 4, COLOUR.ink, 0.85).strokeCircle(0, 0, R);
        g.lineStyle(SUPER.ringStrokePx, 0x4a4d6e, 1).strokeCircle(0, 0, R);
        if (i > 0) {
          g.lineStyle(SUPER.ringStrokePx, COLOUR.sunnyGold, 1);
          g.beginPath();
          g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * i) / SUPER.ringSteps);
          g.strokePath();
        }
      });
    }
    this._ring = scene.add
      .image(0, 0, key(0))
      .setScale(BAKED_SCALE)
      .setDepth(depth)
      .setVisible(false);
    this._glow = scene.add
      .image(0, 0, SUPER.glowKey)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(SUPER.tint)
      .setDepth(depth - 1)
      .setVisible(false);
  }

  /** Round (x, y), `share` of the way filled; `charged` glows and beats. */
  show(x: number, y: number, share: number, charged: boolean, now: number, alpha: number): void {
    if (share <= 0 || bigOn()) return this.hide();
    const beat = charged && !LOW_POWER ? 1 + 0.1 * Math.sin(now / 80) : 1;
    this._ring
      .setTexture(key(ringFrame(share)))
      .setVisible(true)
      .setPosition(x, y)
      .setScale(BAKED_SCALE * beat)
      .setAlpha(alpha);
    const g = charged ? 1 : 0;
    this._glow
      .setVisible(g > 0 && alpha > 0)
      .setPosition(x, y)
      .setScale(((R * 2.4) / SUPER.glowBakePx) * BAKED_SCALE * beat)
      .setAlpha(0.85 * alpha);
  }

  hide(): void {
    this._ring.setVisible(false);
    this._glow.setVisible(false);
  }

  destroy(): void {
    this._ring.destroy();
    this._glow.destroy();
  }
}
