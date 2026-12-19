/**
 * Whether a mouse is off the game canvas. Phaser keeps reporting the mouse's position while it is
 * outside the page's canvas (window events), clamped to the edge, so the aim would point off the
 * right side of the wall. The game reads this to park the aim and to coach the player back in.
 * A finger never counts as outside: a lift is not a leave.
 */

import Phaser from 'phaser';

export class MouseOutsideWatch {
  private _out = false;
  private readonly _onOut = (): void => {
    if (!this._isTouch()) this._out = true;
  };
  private readonly _onOver = (): void => {
    this._out = false;
  };

  /** `events` is Phaser's input manager emitter (it fires GAME_OUT and GAME_OVER whatever scene is paused). */
  constructor(
    private readonly _events: Phaser.Events.EventEmitter,
    private readonly _isTouch: () => boolean,
  ) {
    _events.on(Phaser.Input.Events.GAME_OUT, this._onOut);
    _events.on(Phaser.Input.Events.GAME_OVER, this._onOver);
  }

  /** True while the mouse is off the canvas. */
  get outside(): boolean {
    return this._out && !this._isTouch();
  }

  /** Stops listening. */
  destroy(): void {
    this._events.off(Phaser.Input.Events.GAME_OUT, this._onOut);
    this._events.off(Phaser.Input.Events.GAME_OVER, this._onOver);
  }
}
