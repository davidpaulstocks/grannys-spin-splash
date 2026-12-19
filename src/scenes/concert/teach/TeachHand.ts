/**
 * The teaching hand: the painted hint hand slides to a point, presses it with a pulse ring, lifts
 * and rests, over and over until it is dismissed. It never takes a press (it is not interactive),
 * so the button under it is pressed exactly as without it.
 */

import Phaser from 'phaser';

import { handPicture } from '../../../ui/GhostFinger';
import { OBJECTIVE } from './objective.data';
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

/** The hand eases to a moving target with this time constant, ms (settled within OBJECTIVE.followMs). */
const FOLLOW_TAU_MS = OBJECTIVE.followMs / 3;

interface Pose {
  /** 0 the hand is at its start offset, 1 its fingertip is on the target. */
  k: number;
  press: number;
}

export class TeachHand {
  private readonly _hand: Phaser.GameObjects.Container;
  private readonly _pose: Pose = { k: 0, press: 1 };
  private _ring: Phaser.GameObjects.Image | null = null;
  private _at: { x: number; y: number } | null = null;
  private _dead = false;

  /** @param big the pulse ring is the large one (the blaster's) */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _target: () => { x: number; y: number } | null,
    private readonly _big: boolean,
  ) {
    this._hand = _scene.add.container(0, 0, [handPicture(_scene)]);
    this._hand.setDepth(TEACH_DEPTH).setScale(HAND_SCALE).setAlpha(0);
    _scene.events.on(Phaser.Scenes.Events.UPDATE, this._follow, this);
    this._loop();
  }

  /** Fades the hand away and frees it. */
  stop(): void {
    if (this._dead) return;
    this._dead = true;
    this._scene.events.off(Phaser.Scenes.Events.UPDATE, this._follow, this);
    this._scene.tweens.killTweensOf(this._pose);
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

  /** Every frame the fingertip stays on the target's CURRENT place, so a moving target is followed. */
  private _follow(_time: number, delta: number): void {
    if (this._dead) return;
    const to = this._target();
    if (!to) return;
    if (!this._at) this._at = { x: to.x, y: to.y };
    const a = 1 - Math.exp(-delta / FOLLOW_TAU_MS);
    this._at = { x: this._at.x + (to.x - this._at.x) * a, y: this._at.y + (to.y - this._at.y) * a };
    const away = 1 - this._pose.k;
    this._hand
      .setPosition(this._at.x + HAND_START_OFFSET.x * away, this._at.y + HAND_START_OFFSET.y * away)
      .setScale(HAND_SCALE * this._pose.press);
  }

  private _loop(): void {
    if (this._dead) return;
    if (!this._target()) {
      this._hand.setAlpha(0);
      this._scene.time.delayedCall(HAND_REST_MS, () => this._loop());
      return;
    }
    this._at = null;
    this._pose.k = 0;
    this._pose.press = 1;
    this._hand.setAlpha(0);
    this._scene.tweens.chain({
      targets: this._pose,
      tweens: [
        {
          k: 1,
          duration: HAND_SLIDE_MS,
          ease: 'Quad.easeOut',
          onStart: () =>
            this._scene.tweens.add({ targets: this._hand, alpha: 1, duration: HAND_SLIDE_MS }),
        },
        {
          press: HAND_PRESS_SCALE,
          duration: HAND_PRESS_MS,
          ease: 'Quad.easeIn',
          onComplete: () => this._pulse(),
        },
        { press: 1, duration: HAND_LIFT_MS, ease: 'Quad.easeOut' },
        {
          press: 1,
          duration: HAND_REST_MS,
          onStart: () =>
            this._scene.tweens.add({ targets: this._hand, alpha: 0, duration: HAND_REST_MS }),
          onComplete: () => this._loop(),
        },
      ],
    });
  }

  private _pulse(): void {
    if (this._dead) return;
    const at = this._at ?? this._target();
    if (!at) return;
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
