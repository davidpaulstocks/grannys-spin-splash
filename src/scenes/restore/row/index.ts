/** row/: the collected band and the next place's bubble (overnight lane B). The kit calls only `createRow`. */

import type { RestoreContext, RowPort } from '../restore.types';
import { Row } from './Row';

/** Builds row/'s port. */
export function createRow(ctx: RestoreContext): RowPort {
  return new Row(ctx);
}
