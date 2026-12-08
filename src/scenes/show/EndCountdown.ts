/**
 * The end card's way of going on by itself: after `delayMs` (an Encore offer stays on screen
 * first) the bar under the buttons closes over `runMs` and then `onGo` runs, as if play had been
 * pressed. `stop` ends it for good (play or Home pressed, or the Encore button touched).
 */

import type Phaser from 'phaser';

import type { EndCountdown as Plan } from '../../systems/autoAdvance';
import type { CountdownBar } from '../../ui/CountdownBar';

export class EndCountdown {
  private _delay: Phaser.Time.TimerEvent | null = null;
  private _run: Phaser.Time.TimerEvent | null = null;
  private _stopped = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _bar: CountdownBar,
    private readonly _plan: Plan,
    private readonly _onGo: () => void,
  ) {}

  /** The card is complete (its last element has landed): the countdown starts, after its delay. */
  arm(): void {
    if (this._stopped) return;
    this._delay = this._scene.time.delayedCall(this._plan.delayMs, () => {
      if (this._stopped) return;
      this._bar.start(this._plan.runMs);
      this._run = this._scene.time.delayedCall(this._plan.runMs, () => {
        this._stopped = true;
        this._onGo();
      });
    });
  }

  /** Ends it for good. */
  stop(): void {
    this._stopped = true;
    this._delay?.remove();
    this._run?.remove();
    this._bar.stop();
  }
}
