/**
 * The wind-up tell, shown on the villain himself: while he readies a throw (he already holds the thing
 * he will throw at his shoulder, `BossMissiles.tell`) a hot glow swells and throbs behind him, in
 * orange when Granny has hearts to lose and red otherwise. It replaced a lone "!" badge over his head
 * that a child could not read (docs/CARNIVAL_LEGIBILITY_2026-12-24.md); where the throw will land is
 * shown at the landing spot (`ammo/AmmoWarnings.ts`).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { ART } from './carnivalArt';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';

/** Under the boss's picture (10). */
const DEPTH = 9;
/** Three throbs a second: never faster (the 3 Hz rule). */
const PULSE_HZ = 3;
/** The glow's size as a share of his size, and its strength. */
const SIZE_SHARE = 1.15;
const ALPHA = 0.75;
/** The baked glow's radius (`ART.glow`). */
const GLOW_R = 120;

export class BossTell {
  private readonly _img: Phaser.GameObjects.Image;
  private _k = 0;

  constructor(scene: Phaser.Scene) {
    this._img = scene.add
      .image(0, 0, ART.glow)
      .setDepth(DEPTH)
      .setTint(activeJeopardy() ? COLOUR.heatOrange : COLOUR.danger)
      .setVisible(false);
  }

  /** Follows a boss: the glow behind him while `on`; `ms` is the fight's clock. */
  follow(on: boolean, t: { x: number; y: number; size: number }, ms: number): void {
    // It swells in over a fifth of a second and lets go as quickly.
    this._k = Math.max(0, Math.min(1, this._k + (on ? 0.12 : -0.2)));
    if (this._k <= 0) {
      this._img.setVisible(false);
      return;
    }
    const throb = 0.5 + 0.5 * Math.sin((ms / 1000) * PULSE_HZ * Math.PI * 2);
    const r = t.size * SIZE_SHARE * (0.92 + 0.12 * throb);
    this._img
      .setVisible(true)
      .setPosition(t.x, t.y)
      .setAlpha(this._k * ALPHA * (0.75 + 0.25 * throb))
      .setScale((BAKED_SCALE * r) / GLOW_R);
  }

  destroy(): void {
    this._img.destroy();
  }
}
