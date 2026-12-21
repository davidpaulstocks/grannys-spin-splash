/**
 * A stand-in for Granny's barrel view (hose/, wave 3): a baked barrel and two hands at the bottom
 * centre, turning toward the aim, so the ground is never empty while the painted rig is still on
 * its way. It is only a picture: the water leaves from the hose's fallback muzzle until the real
 * rig takes over (`RigKeeper`).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import {
  RIG_HEIGHT_SHARE,
  RIG_HEIGHT_SHARE_UPRIGHT,
  rigLift,
  rigSlide,
  rigTurn,
} from '../../show/rig/rigRules';
import { RESTORE_DEPTH } from '../restore.data';
import { STAND_IN_RIG } from './hose.data';

const OUTLINE_PX = 5;

export class RigStandIn {
  private readonly _image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    const { key, widthPx, heightPx } = STAND_IN_RIG;
    bakeGraphics(scene, key, Math.max(widthPx, heightPx) / 2, (g) => {
      const w = widthPx / 2;
      const h = heightPx / 2;
      // The sleeves, the barrel, then the two hands on it.
      g.fillStyle(COLOUR.grannyPink, 1).fillRect(-w * 0.62, h * 0.1, w * 0.4, h * 0.9);
      g.fillRect(w * 0.22, h * 0.1, w * 0.4, h * 0.9);
      g.fillStyle(COLOUR.softSlate, 1).fillRoundedRect(-w * 0.2, -h, w * 0.4, h * 1.7, 14);
      g.lineStyle(OUTLINE_PX, COLOUR.ink, 1).strokeRoundedRect(-w * 0.2, -h, w * 0.4, h * 1.7, 14);
      g.fillStyle(COLOUR.cloud, 1).fillCircle(-w * 0.32, h * 0.2, w * 0.24);
      g.fillCircle(w * 0.32, h * 0.2, w * 0.24);
      g.strokeCircle(-w * 0.32, h * 0.2, w * 0.24);
      g.strokeCircle(w * 0.32, h * 0.2, w * 0.24);
    });
    this._image = scene.add
      .image(0, 0, key)
      .setOrigin(0.5, 0.5)
      .setDepth(RESTORE_DEPTH.rig)
      .setVisible(false);
  }

  /** One frame: stands at the bottom centre (sliding and turning with the aim). */
  update(aimX: number, aimY: number): void {
    const height = view.height * (view.portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE);
    const scale = height / STAND_IN_RIG.heightPx;
    const px = view.centreX + rigSlide(aimX - view.centreX);
    const py = view.bottom - rigLift(view.portrait);
    const turn = rigTurn(aimX - px, py - aimY);
    this._image
      .setVisible(true)
      .setScale(scale * BAKED_SCALE)
      .setRotation(turn)
      .setOrigin(0.5, 1)
      .setPosition(px, py);
  }

  destroy(): void {
    this._image.destroy();
  }
}
