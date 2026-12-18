/**
 * The teaching hand: the painted hint hand slides to a point, presses it with a pulse ring, lifts
 * and rests, over and over until it is dismissed. It never takes a press (it is not interactive),
 * so the button under it is pressed exactly as without it.
 */

import type Phaser from 'phaser';

import { handPicture } from '../../../ui/GhostFinger';
import { pulseRing } from './teachArt';
import {
  HAND_FADE_MS,
  HAND_LIFT_MS,
  HAND_PRESS_MS,
  HAND_PRESS_SCALE,
  HAND_REST_MS,
  HAND_SCALE,
  HAND_SLIDE_MS,
  HAND_START_OFFSET,
  RING_GROW,
  RING_MS,
  TEACH_DEPTH,
} from './teach.data';

export class TeachHand {
  private readonly _hand: Phaser.GameObjects.Container;
  private _ring: Phaser.GameObjects.Image | null = null;
  private _dead = false;

  /** @param big the pulse ring is the large one (the blaster's) */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _at: () => { x: number; y: number } | null,
    private readonly _big: boolean,
  ) {
    this._hand = _scene.add.container(0, 0, [handPicture(_scene)]);
    this._hand.setDepth(TEACH_DEPTH).setScale(HAND_SCALE).setAlpha(0);
    this._loop();
  }

  /** Fades the hand away and frees it. */
  stop(): void {
    if (this._dead) return;
    this._dead = true;
    this._scene.tweens.killTweensOf(this._hand);
    this._ring?.destroy();
    this._ring = null;
    this._scene.tweens.add({
      targets: this._hand,
      alpha: 0,
      duration: HAND_FADE_MS,
      onComplete: () => this._hand.destroy(),
    });
  }

  private _loop(): void {
    if (this._dead) return;
    const at = this._at();
    if (!at) {
      this._hand.setAlpha(0);
      this._scene.time.delayedCall(HAND_REST_MS, () => this._loop());
      return;
    }
    this._hand
      .setPosition(at.x + HAND_START_OFFSET.x, at.y + HAND_START_OFFSET.y)
      .setScale(HAND_SCALE)
      .setAlpha(0);
    this._scene.tweens.chain({
      targets: this._hand,
      tweens: [
        {
          x: at.x,
          y: at.y,
          alpha: 1,
          duration: HAND_SLIDE_MS,
          ease: 'Quad.easeOut',
        },
        {
          scale: HAND_SCALE * HAND_PRESS_SCALE,
          duration: HAND_PRESS_MS,
          ease: 'Quad.easeIn',
          onComplete: () => this._pulse(at),
        },
        { scale: HAND_SCALE, duration: HAND_LIFT_MS, ease: 'Quad.easeOut' },
        { alpha: 0, duration: HAND_REST_MS, ease: 'Linear', onComplete: () => this._loop() },
      ],
    });
  }

  private _pulse(at: { x: number; y: number }): void {
    if (this._dead) return;
    const ring = pulseRing(this._scene, this._big)
      .setPosition(at.x, at.y)
      .setDepth(TEACH_DEPTH - 1);
    this._ring = ring;
    this._scene.tweens.add({
      targets: ring,
      scale: RING_GROW,
      alpha: 0,
      duration: RING_MS,
      ease: 'Quad.easeOut',
      onComplete: () => {
        ring.destroy();
        if (this._ring === ring) this._ring = null;
      },
    });
  }
}
