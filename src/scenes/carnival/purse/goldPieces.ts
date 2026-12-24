/**
 * Gold in three sizes as a pure rule (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md section 1; unit-tested in
 * `tests/unit/goldPieces.test.ts`): what a flying piece is drawn as, by its worth against the next
 * launcher's price. Sizes are shares of the price, so they keep meaning as prices grow.
 */

import type { PieceKind } from '../unlock/spend/spendRules';
import { GOLD_PIECES } from './purse.data';

export type { PieceKind };

/** A piece worth `worth` gold against `price`: under 3% a coin, 3 to 15% a gold bar, 15% or more a money bag. */
export function pieceKind(worth: number, price: number): PieceKind {
  if (!(price > 0) || !(worth > 0)) return 'coin';
  const share = worth / price;
  if (share >= GOLD_PIECES.bagFrom) return 'bag';
  return share >= GOLD_PIECES.barFrom ? 'bar' : 'coin';
}
