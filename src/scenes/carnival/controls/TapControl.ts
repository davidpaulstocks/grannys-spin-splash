/** 'tap': a press or drag anywhere is the aim point and the water streams while held (the original scheme). */

import type Phaser from 'phaser';

import type { CarnivalFire } from '../CarnivalFire';
import { isClaimed, type Scheme } from './schemeTypes';

export class TapControl implements Scheme {
  private readonly _off: (() => void)[] = [];

  /** `touchToo` false: only a mouse is read (the stick scheme's mouse fallback). */
  constructor(
    _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
    touchToo = true,
  ) {
    const input = _scene.input;
    const ok = (p: Phaser.Input.Pointer): boolean =>
      (touchToo || !p.wasTouch) && !isClaimed(p.id);
    const move = (p: Phaser.Input.Pointer): void => {
      if (ok(p)) _fire.aimAt(p.worldX, p.worldY, p.wasTouch);
    };
    const down = (p: Phaser.Input.Pointer): void => {
      if (!ok(p)) return;
      move(p);
      _fire.down = true;
      _fire.fireNow(_scene.time.now);
    };
    const up = (p: Phaser.Input.Pointer): void => {
      if (ok(p)) _fire.down = false;
    };
    input.on('pointermove', move);
    input.on('pointerdown', down);
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    this._off.push(
      () => input.off('pointermove', move),
      () => input.off('pointerdown', down),
      () => input.off('pointerup', up),
      () => input.off('pointerupoutside', up),
    );
  }

  cross(moved: boolean, touch: boolean): boolean {
    return moved && !touch;
  }

  destroy(): void {
    this._off.forEach((f) => f());
    this._fire.down = false;
  }
}
