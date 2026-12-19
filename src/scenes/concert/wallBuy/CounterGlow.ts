/**
 * The only anticipation before the blaster crate: the coin counter glows gold for a second, once per
 * price, when the bank first reaches 80% of it. Nothing stays on screen (a baked glow, shown briefly).
 */

import type Phaser from 'phaser';

import type { CrateOpenInputs } from '../concertRules';
import { counterGlowDue } from '../concertRules';
import { COUNTER_GLOW_MS } from '../concert.data';
import { COUNTER_DEPTH } from '../concertPlay.data';
import { warmGlow } from '../teach/teachArt';

const GLOW_RADIUS_PX = 90;
const GLOW_SOLID_PX = 24;
const GLOW_PEAK_ALPHA = 0.9;

export class CounterGlow {
  private readonly _glow: Phaser.GameObjects.Image;
  private _glowedFor: number | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    this._glow = warmGlow(_scene, GLOW_RADIUS_PX, GLOW_SOLID_PX)
      .setDepth(COUNTER_DEPTH - 1)
      .setVisible(false);
  }

  /** One refresh: glows when the bank first reaches the share of this price. */
  update(gate: CrateOpenInputs, at: { x: number; y: number }): void {
    if (!counterGlowDue(gate, this._glowedFor)) return;
    this._glowedFor = gate.price;
    this._glow.setPosition(at.x, at.y).setVisible(true).setAlpha(GLOW_PEAK_ALPHA);
    this._scene.tweens.add({
      targets: this._glow,
      alpha: 0,
      duration: COUNTER_GLOW_MS,
      onComplete: () => this._glow.setVisible(false),
    });
  }

  /** Takes it away. */
  destroy(): void {
    this._glow.destroy();
  }
}
