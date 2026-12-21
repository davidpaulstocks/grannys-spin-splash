/** What a twist asks of its manager (lane 12): events and the calm budget, so each twist stays a small class. */

import type { TwistKind } from '../restore.types';

export interface TwistHost {
  /** Tells the bus a twist of `kind` has started or completed, and takes or gives back its slot of attention. */
  began(kind: TwistKind): void;
  ended(kind: TwistKind): void;
}
