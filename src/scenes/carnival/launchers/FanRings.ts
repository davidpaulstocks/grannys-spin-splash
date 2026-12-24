/**
 * The extra landing rings of a fan: the preview's own ring is the first, these are the others. With
 * the `pay` arm on it also shows a volley's row of rings and what a cluster, roller or mega adds
 * (`payloads/PayMarks.ts`).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { CTL } from '../controls/controls.data';
import { RING_KEY } from '../controls/PreviewLine';
import type { Pt } from './launcherRules';
import { payOn } from './payArm';
import { PAY_PREVIEW_RINGS } from './payloads/payload.data';
import { PayMarks } from './payloads/PayMarks';
import type { PayloadMarks } from './payloads/payPlan';

const MAX_RINGS = 6;

export class FanRings {
  private readonly _rings: Phaser.GameObjects.Image[] = [];
  private readonly _marks: PayMarks | null;

  constructor(scene: Phaser.Scene) {
    const pay = payOn();
    for (let i = 0; i < (pay ? PAY_PREVIEW_RINGS : MAX_RINGS); i++)
      this._rings.push(
        scene.add
          .image(0, 0, RING_KEY)
          .setScale(BAKED_SCALE)
          .setDepth(CTL.dotDepth)
          .setVisible(false),
      );
    this._marks = pay ? new PayMarks(scene) : null;
  }

  /** Shows a ring at each point (gold when `hot`), and a payload's marks when the plan has them. */
  show(points: readonly Pt[], hot: boolean, alpha: number, marks?: PayloadMarks | null): void {
    this._rings.forEach((r, i) => {
      const p = points[i];
      if (!p) return void r.setVisible(false);
      r.setVisible(true)
        .setPosition(p.x, p.y)
        .setScale(BAKED_SCALE)
        .setTint(hot ? COLOUR.sunnyGold : 0xffffff)
        .setAlpha(alpha);
    });
    this._marks?.show(marks, hot, alpha);
  }

  hide(): void {
    for (const r of this._rings) r.setVisible(false);
    this._marks?.hide();
  }

  destroy(): void {
    for (const r of this._rings) r.destroy();
    this._marks?.destroy();
  }
}
