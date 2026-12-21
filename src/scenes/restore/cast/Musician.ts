/**
 * One musician of the place (lane 3): the seat's spinner (full colour, turning as fast as it has
 * been soaked), its faded look laid over it, and the contract's `CastMember`. It never lays itself
 * out again: the seat is where `ShowWall.layOut` put it, once.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { mountSizes } from '../../../entities/spinner/mountGeometry';
import { RESTORE_DEPTH } from '../restore.data';
import type { CastMember } from '../restore.types';
import { CALL_PULSE, VISIBLE_ALPHA } from './cast.data';
import { alphasFor, popScaleAt, speedForSoak } from './castRules';
import { createFadedLook } from './fadedLook';

export class Musician {
  /** 0 to 1: how far the faded sketch has faded onto the stage (a tween drives it). */
  appear = 0;
  private _backAt = -1;
  private readonly _look: Phaser.GameObjects.Container;

  constructor(
    private readonly _scene: Phaser.Scene,
    readonly member: CastMember,
    readonly spinner: Spinner,
  ) {
    const def = spinner.def;
    const sizes = mountSizes(def.r * spinner.sizeScale);
    const pictureKey =
      def.pictureKey ?? (def.icon ? SPRITE_KEYS.instrumentIcon(def.icon) : undefined);
    this._look = createFadedLook(
      _scene,
      spinner.x,
      spinner.y,
      sizes.disc,
      sizes.picture,
      pictureKey,
    );
    spinner.setDepth(RESTORE_DEPTH.cast);
    spinner.locked = true;
    spinner.currentSpeed = 0;
    this.refresh();
  }

  /** Marks the return: the pop starts from `time` (scene ms). */
  markBack(time: number): void {
    this._backAt = time;
    this.spinner.pulse(1);
  }

  /** Brings the picture in line with `member.soak` and `appear`. */
  refresh(): void {
    const a = alphasFor(this.member.soak, this.appear);
    const spinner = this.spinner;
    spinner.currentSpeed = speedForSoak(this.member.soak);
    spinner.setAlpha(a.spinner);
    spinner.setVisible(a.spinner > VISIBLE_ALPHA);
    this._look.setAlpha(a.look);
    this._look.setVisible(a.look > VISIBLE_ALPHA);
  }

  /** A small call: the faded look swells twice, gently (the ripple is the cast's). */
  call(): void {
    this._scene.tweens.add({
      targets: this._look,
      scaleX: 1 + CALL_PULSE.scale,
      scaleY: 1 + CALL_PULSE.scale,
      duration: CALL_PULSE.swellMs,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeInOut',
    });
  }

  /** One frame: the pop, the spin and the cross-fade. */
  update(time: number, delta: number): void {
    this.spinner.popScale = this._backAt < 0 ? 1 : popScaleAt(time - this._backAt);
    this.refresh();
    if (this.spinner.visible) this.spinner.update(time, delta);
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._look);
    this._look.destroy();
    this.spinner.destroy();
  }
}
