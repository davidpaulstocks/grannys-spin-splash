/** The boss bar's gold chunk: the health a hit took stays a moment, then drains, and the bar pops (rules in `bossBarRules.ts`). */

import type Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import { ART } from './carnivalArt';
import {
  BOSS_BAR_H,
  BOSS_TRAIL,
  NO_TRAIL,
  notchShares,
  trailStep,
  type BossBarLayout,
} from './bossBarRules';

/** Between the bar's dark back and the red health over it; the notches sit over the health. */
const DEPTH = 70.5;
const NOTCH_DEPTH = 71.5;
const NOTCH_W = 3;

export class BossBarTrail {
  private readonly _img: Phaser.GameObjects.Image;
  private _t = NO_TRAIL;
  private _health = 1;
  private _l: BossBarLayout | null = null;
  /** Thin Ink notches cutting the bar into chunks. */
  private readonly _notches: Phaser.GameObjects.Image[];
  private readonly _shares = notchShares();

  constructor(scene: Phaser.Scene) {
    this._img = scene.add
      .image(0, 0, ART.white)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH)
      .setTint(COLOUR.sunnyGold)
      .setVisible(false);
    this._notches = this._shares.map(() =>
      scene.add
        .image(0, 0, ART.white)
        .setDepth(NOTCH_DEPTH)
        .setTint(COLOUR.ink)
        .setAlpha(0.55)
        .setVisible(false),
    );
  }

  /** The bar is shown at `l` with `health` (0 to 1) left. */
  show(l: BossBarLayout, health: number): void {
    this._l = l;
    this._health = health;
  }

  hide(): void {
    this._l = null;
    this._t = NO_TRAIL;
    this._img.setVisible(false);
    for (const n of this._notches) n.setVisible(false);
  }

  /** One frame: steps the chunk and returns how much taller the bar is drawn now (its pop, 0 when still). */
  update(dtMs: number): number {
    const l = this._l;
    if (!l) return 0;
    this._t = trailStep(this._t, this._health, dtMs);
    const chunk = this._t.share - this._health;
    this._img
      .setVisible(chunk > 0.001)
      .setPosition(l.cx - l.width / 2 + l.width * this._health, l.barY)
      .setDisplaySize(Math.max(1, l.width * chunk), BOSS_BAR_H - 6);
    this._shares.forEach((s, i) =>
      this._notches[i]
        ?.setVisible(true)
        .setPosition(l.cx - l.width / 2 + l.width * s, l.barY)
        .setDisplaySize(NOTCH_W, BOSS_BAR_H - 6),
    );
    return BOSS_TRAIL.pop * this._t.pop;
  }

  destroy(): void {
    this._img.destroy();
    for (const n of this._notches) n.destroy();
  }
}
