/**
 * The camera's answer to a hit: trauma that decays (the shake is its square, wandering smoothly, with
 * a small roll) and one punch along the way the hit was going. It lays its offsets on top of the
 * camera's fit (`cameraNudge`), so a resize in the middle of a shake can never leave the picture shifted.
 */

import type Phaser from 'phaser';

import { beginNudge, setNudge, type NudgeRun } from '../../../utils/cameraNudge';
import { addTrauma, decayTrauma, punchOffset, shakePose } from './damageFeelRules';

export class ScreenShake {
  private readonly _cam: Phaser.Cameras.Scene2D.Camera;
  private _trauma = 0;
  private _t = 0;
  private _punch = { ms: Infinity, px: 0, dx: 0, dy: 1 };
  private _runX: NudgeRun;
  private _runY: NudgeRun;
  private _rolled = false;

  constructor(
    scene: Phaser.Scene,
    /** What all movement is multiplied by (see `motionScale`). */
    private readonly _motion: number,
    private readonly _lowPower: boolean,
  ) {
    this._cam = scene.cameras.main;
    this._runX = beginNudge(this._cam);
    this._runY = beginNudge(this._cam);
  }

  /** Trauma now, 0 to 1 (for tests and the debug read-out). */
  get trauma(): number {
    return this._trauma;
  }

  /** A hit: `trauma` is added and the camera lurches `punchPx` along (dx, dy), the way the hit was going. */
  hit(trauma: number, punchPx: number, dx: number, dy: number): void {
    this._trauma = addTrauma(this._trauma, trauma);
    const len = Math.hypot(dx, dy) || 1;
    this._punch = { ms: 0, px: punchPx, dx: dx / len, dy: dy / len };
  }

  /** One frame of real time, seconds. */
  update(dtS: number): void {
    this._t += dtS;
    this._punch.ms += dtS * 1000;
    const pose = shakePose(this._trauma, this._t, this._motion, this._lowPower);
    this._trauma = decayTrauma(this._trauma, dtS);
    const punch = punchOffset(this._punch.ms, this._punch.px, this._motion) ?? 0;
    // The picture moves by (x, y), so the camera scrolls the other way.
    this._move(-(pose.x + this._punch.dx * punch), -(pose.y + this._punch.dy * punch));
    if (pose.roll !== 0 || this._rolled) {
      this._cam.setRotation(pose.roll);
      this._rolled = pose.roll !== 0;
    }
  }

  private _move(x: number, y: number): void {
    // A refit (a resize) makes a run stale: the fit has set the scroll afresh, so a new run starts from it.
    if (!setNudge(this._cam, this._runX, 1, 0, x)) {
      this._runX = beginNudge(this._cam);
      setNudge(this._cam, this._runX, 1, 0, x);
    }
    if (!setNudge(this._cam, this._runY, 0, 1, y)) {
      this._runY = beginNudge(this._cam);
      setNudge(this._cam, this._runY, 0, 1, y);
    }
  }

  /** Puts the camera back exactly where the fit left it. */
  reset(): void {
    this._trauma = 0;
    this._punch.ms = Infinity;
    this._move(0, 0);
    this._cam.setRotation(0);
    this._rolled = false;
  }
}
