/** The rig test link's loop: cage the creature, hold, free it, hold, again, for any creature and boss. */

import type { ArcStage } from '../ArcStage';
import { CAGING, FREEING, RIG_HOLD_CAGED_MS, RIG_HOLD_FREE_MS } from './drama.data';
import type { DramaRig } from './DramaRig';
import { scriptLength } from './scriptRunner';

type Phase = 'caging' | 'holdCaged' | 'freeing' | 'holdFree';

export class RigLoop {
  phase: Phase = 'caging';
  /** Ms into the current phase, and ms on the cage's own clock. */
  t = 0;
  cageMs = 0;
  loops = 0;

  constructor(
    private readonly _rig: DramaRig,
    private readonly _remake: () => ArcStage,
  ) {
    this._rig.play(CAGING);
  }

  /** Advances the loop by `dtMs`; returns the stage to use (remade at each new loop). */
  update(dtMs: number): void {
    this.t += dtMs;
    if (this.phase === 'caging') this.cageMs += dtMs;
    this._rig.update(dtMs);
    if (this.phase === 'caging' && this.t > scriptLength(CAGING) + 800) this._to('holdCaged');
    else if (this.phase === 'holdCaged' && this.t > RIG_HOLD_CAGED_MS) {
      this._to('freeing');
      this._rig.play(FREEING);
    } else if (this.phase === 'freeing' && this.t > scriptLength(FREEING) + 1800)
      this._to('holdFree');
    else if (this.phase === 'holdFree' && this.t > RIG_HOLD_FREE_MS) {
      this._rig.reset();
      this._remake();
      this.loops++;
      this.cageMs = 0;
      this._to('caging');
      this._rig.play(CAGING);
    }
  }

  private _to(p: Phase): void {
    this.phase = p;
    this.t = 0;
  }
}
