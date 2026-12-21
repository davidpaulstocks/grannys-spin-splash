/** travel/: the bus (lane 10). The kit calls only `createTravel`. */

import type { RestoreContext, TravelPort } from '../restore.types';
import { BusStop } from './BusStop';

/** Builds travel/'s port. */
export function createTravel(ctx: RestoreContext): TravelPort {
  return new BusStop(ctx);
}
