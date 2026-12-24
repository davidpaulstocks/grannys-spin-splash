/**
 * The painted hand that shows a new player, once ever, that the Line-Up badge opens when it is held: it
 * reaches up from under the badge, presses and holds it while the gold ring fills, lifts, and does it
 * once more (`pipRules.handAt`). It never opens anything and never takes the pointer; a real press on
 * the badge, or the badge stepping aside, ends it. Its key goes into the save's `teachDone` as it
 * starts, so it is shown once per save even if the player leaves mid-way.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../../assets/keys';
import { saveManager } from '../../../../systems/SaveManager';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../../../ui/hand.data';
import { HAND } from './pip.data';
import { handAt, handDue } from './pipRules';

/** How often, ms, a calm badge asks the save whether the hand is due. */
const ASK_EVERY_MS = 1000;
/** The hand's height on the badge, as a share of the usual hint hand's. */
const HAND_SHARE = 0.85;

export class PipHand {
  private _img: Phaser.GameObjects.Image | null = null;
  private _t = 0;
  private _calm = 0;
  private _askedAt = -ASK_EVERY_MS;
  /** Taught already (in this save, or just now): never again. */
  private _taught = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _depth: number,
  ) {}

  /**
   * One frame at the badge's centre (`x`, `y`): `calm` while the badge is shown and nobody holds it.
   * Returns the ring the hand is filling (0 to 1), or -1 while it is not showing.
   */
  step(x: number, y: number, calm: boolean, dtMs: number, now: number): number {
    if (!calm) {
      this._calm = 0;
      this.stop();
      return -1;
    }
    this._calm += dtMs;
    if (!this._img) {
      if (this._taught || now - this._askedAt < ASK_EVERY_MS) return -1;
      this._askedAt = now;
      if (!this._due()) return -1;
      this._start();
      if (!this._img) return -1;
    }
    this._t += dtMs;
    const h = handAt(this._t);
    if (h.done) {
      this.stop();
      return -1;
    }
    this._img.setPosition(x, y + h.offset).setAlpha(h.alpha);
    return h.fill;
  }

  /** Ends the hand now (a real press, the badge stepping aside). */
  stop(): void {
    if (!this._img) return;
    this._img.destroy();
    this._img = null;
  }

  /** The player opened the Line-Up by themselves: the lesson is learnt. */
  learnt(): void {
    this.stop();
    if (this._taught) return;
    this._taught = true;
    this._record();
  }

  private _due(): boolean {
    const save = saveManager.load();
    if (save.teachDone.includes(HAND.teachKey)) {
      this._taught = true;
      return false;
    }
    return handDue(save.teachDone, save.unlockedGuns.length, this._calm);
  }

  private _start(): void {
    if (!this._scene.textures.exists(SPRITE_KEYS.hintHand)) return;
    this._taught = true;
    this._record();
    this._t = 0;
    const img = this._scene.add
      .image(0, 0, SPRITE_KEYS.hintHand)
      .setOrigin(HAND_TIP.x, HAND_TIP.y)
      .setDepth(this._depth)
      .setAlpha(0);
    img.setScale((HAND_DISPLAY_HEIGHT * HAND_SHARE) / img.height);
    this._img = img;
  }

  private _record(): void {
    const save = saveManager.load();
    if (save.teachDone.includes(HAND.teachKey)) return;
    saveManager.save({ ...save, teachDone: [...save.teachDone, HAND.teachKey] });
  }

  destroy(): void {
    this.stop();
  }
}
