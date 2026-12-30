/**
 * One quiet mark on the floor in front of the launcher for a missile that will really hit: a flat glass ring
 * on its way in that fills as it nears, whole as it gets there. No sign, no arrow, no dots; two at most and never two on one spot
 * (`marksNow`). `landingWarnings` hands the missiles these, or the older warnings with the switch off.
 */

import type Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { MARK } from '../bossread2/bossClear.data';
import { bossClearOn } from '../bossread2/bossClearOn';
import { CLEAR_ART, MARK_HALF, prepareClearArt } from '../bossread2/clearArt';
import { markAt, marksNow, markSpot } from '../bossread2/clearRules';
import { AmmoWarnings, type WarnedMissile } from './AmmoWarnings';

/** What the missiles ask of whatever warns of their landing. */
export type Warnings = Pick<AmmoWarnings, 'update' | 'hide' | 'destroy'>;

export class LandingMarks implements Warnings {
  private readonly _marks: { rim: Phaser.GameObjects.Image; fill: Phaser.GameObjects.Image }[];

  constructor(scene: Phaser.Scene) {
    prepareClearArt(scene);
    const add = (key: string, depth: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this._marks = Array.from({ length: MARK.cap }, () => ({
      fill: add(CLEAR_ART.fill, MARK.depth - 0.1),
      rim: add(CLEAR_ART.mark, MARK.depth),
    }));
  }

  /** Shows the marks due now; returns how many signs are up (there are none). */
  update(flying: readonly WarnedMissile[]): number {
    const due = marksNow(flying, lightFx());
    const scale = (BAKED_SCALE * MARK.widthPx) / (MARK_HALF.w * 2);
    this._marks.forEach(({ rim, fill }, i) => {
      const w = due[i];
      const f = w && flying[w.index]?.flight;
      rim.setVisible(!!f);
      fill.setVisible(!!f);
      if (!w || !f) return;
      const to = markSpot(f);
      const { fill: full, alpha: a } = markAt(f, w.left);
      rim.setPosition(to.x, to.y).setScale(scale).setAlpha(a);
      fill
        .setPosition(to.x, to.y)
        .setScale(scale * full)
        .setAlpha(a);
    });
    return 0;
  }

  hide(): void {
    for (const { rim, fill } of this._marks) {
      rim.setVisible(false);
      fill.setVisible(false);
    }
  }

  destroy(): void {
    for (const { rim, fill } of this._marks) {
      rim.destroy();
      fill.destroy();
    }
  }
}

/** The landing warnings for a fight. */
export const landingWarnings = (scene: Phaser.Scene, hearts: boolean): Warnings =>
  bossClearOn() ? new LandingMarks(scene) : new AmmoWarnings(scene, hearts, 3, lightFx);
