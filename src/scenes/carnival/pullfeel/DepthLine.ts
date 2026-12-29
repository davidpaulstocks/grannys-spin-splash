/** The depth line: a soft bar across the garden where the bomb will come down, so the depth of a pull is seen from the whole screen, not only from a ring on the lawn. One baked picture. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { Landing } from '../depthfire/DepthFire';
import type { DepthSpan } from '../depthfire/depthFireRules';
import { depthLineLook } from './pullFeelRules';
import { DEPTH_LINE as L } from './pullfeel.data';

export class DepthLine {
  private readonly _img: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    bakeGraphicsRect(scene, L.key, L.halfWidth, L.halfHeight, (g) => {
      const w = L.halfWidth * 2;
      g.fillStyle(COLOUR.cloud, 0.18).fillRoundedRect(
        -L.halfWidth,
        -L.halfHeight,
        w,
        L.halfHeight * 2,
        L.halfHeight,
      );
      g.fillStyle(COLOUR.cloud, 0.55).fillRoundedRect(
        -L.halfWidth,
        -L.coreHalf * 2,
        w,
        L.coreHalf * 4,
        L.coreHalf * 2,
      );
      g.fillStyle(COLOUR.waterBlue, 0.95).fillRoundedRect(
        -L.halfWidth,
        -L.coreHalf,
        w,
        L.coreHalf * 2,
        L.coreHalf,
      );
    });
    this._img = scene.add.image(0, 0, L.key).setDepth(L.depth).setVisible(false);
  }

  /** `power`: the pull (0 to 1). */
  show(at: Landing | null, span: DepthSpan, power: number): void {
    if (!at) return void this._img.setVisible(false);
    const look = depthLineLook(power);
    const [l, r] = span.sides ?? [view.left, view.right];
    this._img
      .setVisible(true)
      .setPosition((l + r) / 2, span.nearY - at.u * (span.nearY - span.backY))
      .setScale((((r - l) * 0.9) / (L.halfWidth * 2)) * BAKED_SCALE, look.thick * BAKED_SCALE)
      .setAlpha(look.alpha);
  }
}
