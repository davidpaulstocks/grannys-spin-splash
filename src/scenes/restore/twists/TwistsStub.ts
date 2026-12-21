/** Lane 0's stub for twists/: no creatures, Dry-lings or boss. Lane 12 replaces it. */

import type { TwistsPort } from '../restore.types';

export class TwistsStub implements TwistsPort {
  readonly active = 0;

  start(): void {
    // Nothing in the stub.
  }

  update(): void {
    // Nothing in the stub.
  }

  destroy(): void {
    // Nothing in the stub.
  }

  takeWater(): boolean {
    return false;
  }
}
