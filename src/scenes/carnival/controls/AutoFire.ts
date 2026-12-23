/**
 * The mouse scheme's automatic throw (factor `autofire`; rules in `autoFireRules.ts`): while the gold
 * brackets sit on what the cursor is on, the launcher is drawn back and let go at its own beat, so a
 * desktop player only has to move the mouse. It reads the gates (the round, a card, a taunt, the cold
 * open, the canvas, the tab) and draws the quick automatic pull on the launcher's own picture.
 */

import type Phaser from 'phaser';

import { autofireOn } from '../../../systems/btFactors';
import type { CarnivalFire } from '../CarnivalFire';
import { playHeld } from '../carnivalPlay';
import type { AimEntry } from './aimRules';
import {
  AUTO_PULL_LET,
  AUTO_PULL_REST,
  autoAllowed,
  autoCadenceMs,
  autoDue,
  autoPullShare,
  cursorOnLock,
} from './autoFireRules';
import type { SlingControl } from './SlingControl';

/** What the automatic throw needs to know of the scene's run (the carnival scene's `state`). */
interface RunState {
  readonly mode?: string;
  readonly coldOpenHolds?: boolean;
}

export class AutoFire {
  /** The factor: on for every mouse player unless a test link says `?arm=autofire:off`. */
  readonly on = autofireOn();
  private _moved = false;
  /** The automatic draw shown on the launcher, 0 to 1. */
  private _pull = 0;
  private readonly _onMove = (p: Phaser.Input.Pointer): void => {
    if (!p.wasTouch) this._moved = true;
  };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
    private readonly _sling: SlingControl,
  ) {
    _scene.input.on('pointermove', this._onMove);
  }

  /** Whether nothing holds the automatic throw back this frame. */
  allowed(wasTouch: boolean): boolean {
    const run = (this._scene as unknown as { state?: RunState }).state;
    return autoAllowed({
      on: this.on,
      mouse: !wasTouch,
      moved: this._moved,
      over: this._scene.input.isOver,
      playing: run?.mode === 'play',
      held: playHeld(),
      coldOpen: run?.coldOpenHolds ?? false,
      hidden: typeof document !== 'undefined' && document.hidden,
      dragging: this._sling.dragging,
    });
  }

  /**
   * One frame with the cursor at `at` and `lock` the main bomb's target: draws the launcher back as
   * the beat comes round and says whether to throw now. `last` is the last throw, by hand or by itself.
   */
  step(
    now: number,
    last: number,
    at: { x: number; y: number },
    lock: AimEntry | null,
    wasTouch: boolean,
  ): boolean {
    if (!this.allowed(wasTouch) || !cursorOnLock(at, lock)) {
      this.letGo();
      return false;
    }
    const cadence = autoCadenceMs(this._fire.launcher);
    if (autoDue(now, last, cadence)) return true;
    this._show(Math.max(this._pull, autoPullShare(now, last, cadence)));
    return false;
  }

  /** A throw left (by hand or by itself): the drawn launcher is let go, so it lunges forward. */
  thrown(): void {
    if (this._pull <= 0) return;
    this._pull = 0;
    this._fire.host.pull?.(0);
    this._sling.autoPull = false;
  }

  /** Nothing to throw at: a draw under way eases back down instead of lunging at nothing. */
  letGo(): void {
    if (this._pull <= 0) return;
    const next = this._pull * AUTO_PULL_LET;
    if (next >= AUTO_PULL_REST) return this._show(next, true);
    this._pull = 0;
    this._sling.autoPull = false;
  }

  private _show(share: number, force = false): void {
    if (share <= 0 && !force) return;
    this._pull = share;
    this._sling.autoPull = true;
    this._fire.host.pull?.(share);
  }

  destroy(): void {
    this._scene.input.off('pointermove', this._onMove);
    this._sling.autoPull = false;
  }
}
