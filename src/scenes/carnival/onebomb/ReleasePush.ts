/** The band lets go: the camera leans in a touch and the launcher jolts back under it, over in an eighth of a second. */

import type Phaser from 'phaser';

import { PUSH } from './onebomb.weight.data';
import { pushAt, pushOf } from './weightRules';

export class ReleasePush {
  private _ms: number = PUSH.ms;
  private _of = 0;
  private _base = 0;
  private _put = 0;

  constructor(private readonly _scene: Phaser.Scene) {}

  thrown(power: number | null): void {
    this._ms = 0;
    this._of = pushOf(power);
  }

  /** How far back the launcher is knocked now, px. */
  get recoil(): number {
    return pushAt(this._ms) * this._of * PUSH.recoilPx;
  }

  update(dtMs: number): void {
    const cam = this._scene.cameras.main;
    // Someone else has moved the camera (a set piece): it is theirs.
    const mine = this._put > 0 && cam.zoom === this._put;
    if (this._put > 0 && !mine) this._put = 0;
    if (this._ms >= PUSH.ms) {
      if (mine) cam.setZoom(this._base);
      this._put = 0;
      return;
    }
    if (!mine) this._base = cam.zoom;
    this._ms += dtMs;
    cam.setZoom(this._base * (1 + PUSH.zoom * this._of * pushAt(this._ms)));
    this._put = cam.zoom;
  }

  destroy(): void {
    if (this._put > 0 && this._scene.cameras.main?.zoom === this._put)
      this._scene.cameras.main.setZoom(this._base);
  }
}
