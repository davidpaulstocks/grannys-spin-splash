/**
 * The painted hand shows the FIRE button (or, in the first two places, an instrument to tap) once, in a player's first show (report section 9): it
 * presses the button a few times, then goes. It appears after a few seconds of play if the button
 * has not been pressed, and stops the moment it is. Nothing is said in words.
 */

import type Phaser from 'phaser';

import { handPicture } from '../../../ui/GhostFinger';

/** Seconds of play before the hand comes, and how long it stays, ms. */
const AFTER_MS = 5000;
const STAYS_MS = 4500;
const DEPTH = 900;

export class FireHint {
  private _waited = 0;
  private _done = false;
  private _hand: Phaser.GameObjects.Container | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _target: () => { readonly x: number; readonly y: number },
    private readonly _enabled: boolean,
    private readonly _pressed: () => boolean,
  ) {}

  /** `playing`: an act is being played. Stops once the player has pressed (the button, or the wall before the button exists). */
  update(delta: number, playing: boolean): void {
    if (!this._enabled || this._done) return;
    if (this._pressed()) return this._stop();
    if (!playing) return;
    this._waited += delta;
    if (!this._hand && this._waited >= AFTER_MS) this._show();
    if (this._waited >= AFTER_MS + STAYS_MS) this._stop();
  }

  private _show(): void {
    const at = this._target();
    const hand = this._scene.add
      .container(at.x, at.y + 40, [handPicture(this._scene)])
      .setScale(1.3)
      .setDepth(DEPTH);
    this._hand = hand;
    this._scene.tweens.add({
      targets: hand,
      y: at.y + 4,
      duration: 260,
      yoyo: true,
      repeat: -1,
      repeatDelay: 220,
      ease: 'Quad.easeOut',
    });
  }

  private _stop(): void {
    this._done = true;
    if (!this._hand) return;
    this._scene.tweens.killTweensOf(this._hand);
    this._hand.destroy();
    this._hand = null;
  }
}
