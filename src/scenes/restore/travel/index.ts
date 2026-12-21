/** travel/: the bus (lane 10). The kit calls only `createTravel`; replace the body behind it. */

import type { RestoreContext, TravelPort } from '../restore.types';
import { TravelStub } from './TravelStub';

/** Builds travel/'s port. */
export function createTravel(ctx: RestoreContext): TravelPort {
  return new TravelStub(ctx);
}
