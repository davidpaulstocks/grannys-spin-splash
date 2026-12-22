/**
 * The warning for a bomb that is aimed at Granny, in Heat Orange: a dotted path from the bomb to
 * where it will land, an orange sign above the play line (where the decision is made) and one at
 * Granny's feet, growing as it nears. Bombs not aimed at her get none. Same shape as MissileWarnings.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { landingPoint, secondsToLand, type Flying } from '../missileRules';
import { playBottom } from '../playArea';
import { HEART_ART } from './heartArt';

type Aimed = Flying & { aimed?: boolean };

/** At most this many aimed bombs are shown at once. */
const SETS = 4;
const DOTS = 6;
const DEPTH = 21;
const PULSE_HZ = 8;
const SIGN_LIFT_PX = 34;
const LINE_SIGN_LIFT_PX = 30;
const RING_SCALE = 0.7;
const DOT_SCALE = 0.55;
const SIGN_BASE = 1.1;
const SIGN_GROW = 0.7;

interface Set {
  readonly sign: Phaser.GameObjects.Image;
  readonly lineSign: Phaser.GameObjects.Image;
  readonly ring: Phaser.GameObjects.Image;
  readonly dots: Phaser.GameObjects.Image[];
}

export class JeopardyWarnings {
  private readonly _sets: Set[];

  constructor(scene: Phaser.Scene) {
    this._sets = Array.from({ length: SETS }, () => ({
      sign: scene.add
        .image(0, 0, HEART_ART.warn)
        .setDepth(DEPTH + 1)
        .setScale(BAKED_SCALE)
        .setVisible(false),
      lineSign: scene.add
        .image(0, 0, HEART_ART.warn)
        .setDepth(DEPTH + 1)
        .setScale(BAKED_SCALE)
        .setVisible(false),
      ring: scene.add
        .image(0, 0, ART.ring)
        .setDepth(DEPTH)
        .setTint(COLOUR.heatOrange)
        .setScale(BAKED_SCALE * RING_SCALE)
        .setVisible(false),
      dots: Array.from({ length: DOTS }, () =>
        scene.add
          .image(0, 0, ART.droplet)
          .setDepth(DEPTH)
          .setTint(COLOUR.heatOrange)
          .setScale(BAKED_SCALE * DOT_SCALE)
          .setVisible(false),
      ),
    }));
  }

  /** Shows a warning for each aimed bomb in `flying` (the rest are put away); `age` is the fight's clock, s. */
  update(flying: readonly (Aimed | null)[], landY: number, age: number): void {
    const lineY = playBottom();
    const aimed = flying.filter((f): f is Aimed => !!f && f.aimed !== false);
    this._sets.forEach((set, i) => {
      const f = aimed[i];
      const at = f ? landingPoint(f, landY) : null;
      if (!f || !at) return this._hide(set);
      const left = secondsToLand(f, landY);
      const near = Math.max(0, Math.min(1, 1 - left / 2.4));
      const pulse = 1 + 0.2 * Math.sin(age * PULSE_HZ * (1 + near) + i);
      const k = SIGN_BASE + SIGN_GROW * near;
      set.sign
        .setVisible(true)
        .setPosition(at.x, at.y - SIGN_LIFT_PX)
        .setAlpha(0.55 + 0.45 * near)
        .setScale(BAKED_SCALE * pulse * k);
      set.lineSign
        .setVisible(true)
        .setPosition(at.x, lineY - LINE_SIGN_LIFT_PX)
        .setAlpha(0.55 + 0.45 * near)
        .setScale(BAKED_SCALE * pulse * k * 0.85);
      set.ring
        .setVisible(true)
        .setPosition(at.x, at.y)
        .setAlpha(0.35 + 0.5 * near)
        .setScale(BAKED_SCALE * RING_SCALE * (1.5 - 0.5 * near));
      set.dots.forEach((d, j) => {
        const q = (j + 1) / (DOTS + 1);
        d.setVisible(true)
          .setPosition(f.x + (at.x - f.x) * q, f.y + (at.y - f.y) * q)
          .setAlpha(0.85);
      });
    });
  }

  private _hide(set: Set): void {
    set.sign.setVisible(false);
    set.lineSign.setVisible(false);
    set.ring.setVisible(false);
    for (const d of set.dots) d.setVisible(false);
  }

  hide(): void {
    for (const s of this._sets) this._hide(s);
  }

  destroy(): void {
    for (const s of this._sets) {
      s.sign.destroy();
      s.lineSign.destroy();
      s.ring.destroy();
      for (const d of s.dots) d.destroy();
    }
  }
}
