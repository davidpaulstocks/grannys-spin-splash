/** The extra landing rings of a fan: the preview's own ring is the first, these are the others. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { CTL } from '../controls/controls.data';
import { RING_KEY } from '../controls/PreviewLine';
import type { Pt } from './launcherRules';

const MAX_RINGS = 6;

export class FanRings {
  private readonly _rings: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < MAX_RINGS; i++)
      this._rings.push(
        scene.add
          .image(0, 0, RING_KEY)
          .setScale(BAKED_SCALE)
          .setDepth(CTL.dotDepth)
          .setVisible(false),
      );
  }

  /** Shows a ring at each point (gold when `hot`). */
  show(points: readonly Pt[], hot: boolean, alpha: number): void {
    this._rings.forEach((r, i) => {
      const p = points[i];
      if (!p) return void r.setVisible(false);
      r.setVisible(true)
        .setPosition(p.x, p.y)
        .setScale(BAKED_SCALE * 0.8)
        .setTint(hot ? COLOUR.sunnyGold : 0xffffff)
        .setAlpha(alpha);
    });
  }

  hide(): void {
    for (const r of this._rings) r.setVisible(false);
  }

  destroy(): void {
    for (const r of this._rings) r.destroy();
  }
}
