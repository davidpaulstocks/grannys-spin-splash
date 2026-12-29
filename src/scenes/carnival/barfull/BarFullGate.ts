/** The full bar's gate on the wave director: it times how long the bar has been full and says what the director does. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { setDebugHook } from '../../../utils/debugHook';
import { goalProgress, setGoalProgress } from '../goalbar/goalbarState';
import { BOSS_APPROACH } from '../waves/waveThemes.data';
import { BARFULL_ON } from './barfull.data';
import { barIsFull, barfullOn, bossDue, gateStep, type GateStep } from './barfullRules';

export class BarFullGate {
  private _fullMs: number | null = null;
  private _fromFull = false;
  private readonly _on = barfullOn(BARFULL_ON, pageSearch(), TEST_LINKS_ENABLED);

  constructor() {
    // A new scene's story starts at nothing: the last place's full bar must not carry over.
    setGoalProgress(0, 0);
    setDebugHook('__barfullDebug', () => ({
      ...goalProgress(),
      fullMs: this._fullMs,
      fromFull: this._fromFull,
    }));
  }

  /** One frame while waves run: how long the bar has been full decides carry on, drain or calm. */
  step(dtMs: number, alive: number): GateStep {
    const g = goalProgress();
    if (!barIsFull(g.progress, g.round)) return 'run';
    this._fullMs = (this._fullMs ?? 0) + dtMs;
    if (!this._on) return 'run';
    const s = gateStep(this._fullMs, alive);
    this._fromFull = s === 'calm';
    return s;
  }

  /** Nothing new is thrown and the boss is on his way (the bar is full and the last ones are finishing). */
  get draining(): boolean {
    return this._on && this._fullMs !== null && !this._fromFull;
  }

  /** The calm's end: the boss comes. */
  bossDue(calmMs: number, emptyMs: number): boolean {
    return bossDue(this._fromFull, calmMs, emptyMs, BOSS_APPROACH);
  }

  /** A fresh lap: the bar starts empty again. */
  reset(): void {
    this._fullMs = null;
    this._fromFull = false;
  }
}
