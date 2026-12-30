/** Counts the frames and time the host has drawn and says whether the 3D stage may show yet (phone1; see `stageGateOpen`). */

import { loadingScreenUp } from '../systems/loadingScreen';
import { stageGateOpen } from './stageGate';
import { phone1On } from './phone1';

export class StageGateClock {
  private _frames = 0;
  private _ms = 0;

  /** One drawn frame of `dtMs`; true once the stage may show. */
  step(dtMs: number, drawn: boolean): boolean {
    this._frames++;
    this._ms += dtMs;
    return stageGateOpen(this._frames, this._ms, loadingScreenUp(), phone1On(), drawn);
  }
}
