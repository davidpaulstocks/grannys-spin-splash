/** The bottle's payoff: the cork pops, fizz and confetti fill the stage and coins rain down. */

import { UNVEIL } from '../fuses.data';
import type { FuseHost, Payoff } from '../fuseHost.types';
import { view } from '../../../../utils/view';

export class Unveil implements Payoff {
  private _ms = 0;

  constructor(private readonly _host: FuseHost) {}

  start(): void {
    const fx = this._host.fx();
    fx.confetti(view.centreX, view.centreY, UNVEIL.confetti);
    fx.coinRain(UNVEIL.coins);
    fx.ring(view.centreX, view.centreY, 4);
    fx.kick(true);
    this._host.pay(UNVEIL.bonus, view.centreX, view.centreY);
    this._host.audio.accent('cheer');
  }

  update(dtMs: number): boolean {
    this._ms += dtMs;
    return this._ms >= UNVEIL.totalMs;
  }

  destroy(): void {
    this._ms = 0;
  }
}
