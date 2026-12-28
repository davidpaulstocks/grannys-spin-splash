/**
 * Lays one CamState on both cameras in the same frame. Phaser's gets it as an offset on top of whatever
 * the scene is doing (its fit, a shake, a zoom kick), and three.js's then copies what Phaser's camera
 * really shows, so the two pictures can never part on the play plane.
 */

import type Phaser from 'phaser';
import type { PerspectiveCamera } from 'three';

import { RENDER_SCALE } from '../config';
import { beginNudge, setNudge, type NudgeRun } from '../utils/cameraNudge';
import { view } from '../utils/view';
import { STILL, stepCam, type CamInput, type CamState } from './camRules';
import { aimLens } from './lens';
import type { CamView } from './project';

/** The camera's turn, which Phaser has as a property but its types leave out. */
interface Turning {
  readonly rotation: number;
}

/** Phaser's shake keeps its offset to itself: it is laid inside the zoom, so it counts in logical px. */
interface ShakeOffsets {
  readonly isRunning: boolean;
  readonly _offsetX: number;
  readonly _offsetY: number;
}

let dolly = 0;
/** How far the eye has drawn back on a charge, as a share: the stage behind reads it. */
export const dollyNow = (): number => dolly;

/** What Phaser's camera shows this frame, its shake included. */
export function seenBy(c: Phaser.Cameras.Scene2D.Camera): CamView {
  const shake = c.shakeEffect as unknown as ShakeOffsets;
  const on = shake.isRunning ? 1 : 0;
  return {
    midX: c.scrollX + c.width / 2 - shake._offsetX * on,
    midY: c.scrollY + c.height / 2 - shake._offsetY * on,
    zoom: c.zoom / RENDER_SCALE,
    roll: (c as unknown as Turning).rotation,
  };
}

export class CamRig {
  private _state: CamState = STILL;
  private _runX: NudgeRun;
  private _runY: NudgeRun;
  /** The turn this rig last left on the camera: any other value is someone else's (a shake's roll). */
  private _left = 0;

  constructor(private readonly _cam: Phaser.Cameras.Scene2D.Camera) {
    this._runX = beginNudge(_cam);
    this._runY = beginNudge(_cam);
  }

  get state(): CamState {
    return this._state;
  }

  /** One frame: steps the state and lays it on Phaser's camera. */
  step(input: CamInput, dtMs: number): void {
    this._state = stepCam(this._state, input, dtMs);
    this._lay(this._state);
  }

  private _lay(s: CamState): void {
    dolly = s.dolly;
    if (!setNudge(this._cam, this._runX, 1, 0, s.x)) {
      this._runX = beginNudge(this._cam);
      setNudge(this._cam, this._runX, 1, 0, s.x);
    }
    if (!setNudge(this._cam, this._runY, 0, 1, s.y)) {
      this._runY = beginNudge(this._cam);
      setNudge(this._cam, this._runY, 0, 1, s.y);
    }
    const now = (this._cam as unknown as Turning).rotation;
    const foreign = now === this._left ? 0 : now;
    this._left = foreign + s.roll;
    this._cam.setRotation(this._left);
  }

  /** What Phaser's camera shows this frame, its shake included. */
  seen(): CamView {
    return seenBy(this._cam);
  }

  /** Points three.js's camera at the same picture. */
  aim(cam: PerspectiveCamera): void {
    aimLens(cam, this.seen(), this._state.dolly, view.width, view.height);
  }

  /** Hands Phaser's camera back as it was. */
  release(): void {
    this._state = STILL;
    this._lay(STILL);
  }
}
