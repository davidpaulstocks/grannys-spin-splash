/** Lane 0's stub for opening/: no gust; the place opens faded. Lane 11 replaces it with Sir Blowdry's sweep. */

import type { OpeningPort, RestoreContext } from '../restore.types';

export class OpeningStub implements OpeningPort {
  readonly running = false;

  constructor(private readonly _ctx: RestoreContext) {
    // Nothing in the stub.
  }

  start(): void {
    this._ctx.bus.emit('openingDone');
  }

  update(): void {
    // Nothing in the stub.
  }

  destroy(): void {
    // Nothing in the stub.
  }

  skip(): void {
    // Nothing in the stub.
  }
}
