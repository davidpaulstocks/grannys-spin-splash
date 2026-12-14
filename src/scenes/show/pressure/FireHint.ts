/**
 * The painted hand shows the FIRE button once, in a player's first show (report section 9): it
 * presses the button a few times, then goes. It appears after a few seconds of play if the button
 * has not been pressed, and stops the moment it is. Nothing is said in words.
 */

import type Phaser from 'phaser';

import { handPicture } from '../../../ui/GhostFinger';
import type { FireButton } from './FireButton';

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
    private readonly _button: FireButton,
    private readonly _enabled: boolean,
  ) {}

  /** `playing`: an act is being played. `pressed`: the button has been pressed this show. */
  update(delta: number, playing: boolean, pressed: boolean): void {
    if (!this._enabled || this._done) return;
    if (pressed) return this._stop();
    if (!playing) return;
    this._waited += delta;
    if (!this._hand && this._waited >= AFTER_MS) this._show();
    if (this._waited >= AFTER_MS + STAYS_MS) this._stop();
  }

  private _show(): void {
    const at = this._button.centre;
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
