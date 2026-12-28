/** Draws the stage's eye in a little when a boss arrives, the camera shakes or a creature pops, and eases it back. Reads the scene only; nothing it does reaches the game. */

import type Phaser from 'phaser';

import type { TargetField } from '../../scenes/carnival/TargetField';
import { easePush, kickFor, kickPush, type Happened } from './pushRules';

interface Inside {
  readonly _field?: TargetField;
  readonly _boss?: unknown;
}
interface Shaking {
  readonly isRunning: boolean;
}

export class PushIn {
  private _push = 0;
  private _was: Happened = { boss: false, shaking: false, alive: 0 };
  private _sincePopMs = 1e9;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** The eye's dolly (a negative share) to lay on top of the camera's own. */
  step(dtMs: number): number {
    const me = this._scene as unknown as Inside;
    const shake = this._scene.cameras.main.shakeEffect as unknown as Shaking;
    const now: Happened = {
      boss: !!me._boss,
      shaking: shake.isRunning,
      alive: me._field ? me._field.list.filter((t) => t.alive).length : 0,
    };
    this._sincePopMs += dtMs;
    const k = kickFor(now, this._was, this._sincePopMs);
    if (k.amount > 0) this._push = kickPush(this._push, k.amount);
    if (k.pop) this._sincePopMs = 0;
    this._was = now;
    this._push = easePush(this._push, dtMs);
    return -this._push;
  }
}
