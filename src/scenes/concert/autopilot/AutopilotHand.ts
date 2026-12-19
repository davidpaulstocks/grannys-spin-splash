/**
 * The autopilot's pictures: the hint hand drifting along with the stream while the blaster plays
 * itself, and a small "your turn" glint where control is handed back. Baked pieces only.
 */

import Phaser from 'phaser';

import { handPicture } from '../../../ui/GhostFinger';
import { BAKED_SCALE } from '../../../utils/bake';
import { TEACH_DEPTH } from '../teach/teach.data';
import { pulseRing, sparkle } from '../teach/teachArt';
import { AUTOPILOT } from './autopilot.data';

const FADE_MS = 220;
const GLINT_RING_RADIUS = 46;

export class AutopilotHand {
  private readonly _hand: Phaser.GameObjects.Container;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _glint: Phaser.GameObjects.Image;
  private _shown = false;

  constructor(private readonly _scene: Phaser.Scene) {
    this._hand = _scene.add
      .container(0, 0, [handPicture(_scene)])
      .setDepth(AUTOPILOT.depth)
      .setScale(AUTOPILOT.handScale)
      .setAlpha(0);
    this._ring = pulseRing(_scene, false)
      .setDepth(TEACH_DEPTH - 1)
      .setAlpha(0);
    this._glint = sparkle(_scene).setDepth(AUTOPILOT.depth).setAlpha(0);
    _scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** True while the hand is meant to be on screen. */
  get shown(): boolean {
    return this._shown;
  }

  /** One frame: the hand bobs onto `at` (null hides it). */
  update(now: number, at: { x: number; y: number } | null, radius: number): void {
    const want = at !== null;
    if (want !== this._shown) {
      this._shown = want;
      this._scene.tweens.killTweensOf([this._hand, this._ring]);
      this._scene.tweens.add({
        targets: [this._hand, this._ring],
        alpha: { from: want ? 0 : 1, to: want ? 0.9 : 0 },
        duration: FADE_MS,
      });
    }
    if (!at) return;
    const away = 1 - Math.abs(Math.sin((now / AUTOPILOT.handBobMs) * Math.PI));
    this._hand.setPosition(at.x + AUTOPILOT.handRest.x * away, at.y + AUTOPILOT.handRest.y * away);
    this._ring.setPosition(at.x, at.y).setScale((BAKED_SCALE * (radius + 8)) / GLINT_RING_RADIUS);
  }

  /** The "your turn" glint at the point control is handed back from. */
  handBack(at: { x: number; y: number }): void {
    this._scene.tweens.killTweensOf(this._glint);
    this._glint
      .setPosition(at.x, at.y)
      .setScale(BAKED_SCALE * 0.4)
      .setAlpha(1);
    this._scene.tweens.add({
      targets: this._glint,
      scale: BAKED_SCALE * AUTOPILOT.glintScale,
      alpha: 0,
      duration: AUTOPILOT.glintMs,
      ease: 'Quad.easeOut',
    });
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._hand, this._ring, this._glint]);
    this._hand.destroy();
    this._ring.destroy();
    this._glint.destroy();
  }
}
