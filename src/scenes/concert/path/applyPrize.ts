/**
 * What a prize looks like on the reveal's card (pure, unit-tested). Saving a prize is
 * `claimPrize` in `prizePath.ts` (called through `collectPrizes` with the record's multiplier);
 * this turns the prize and what it gave into the picture and words the card shows.
 */

import { GRANNY_LADDER_DEFS } from '../../../entities/granny/granny.data';
import { GUN_LADDER } from '../../../entities/gun/gun.data';
import { PAINTS } from '../../../entities/waterParticle/paints.data';
import type { PrizeHaul } from '../busRules';
import type { PrizeContents, PrizeKind } from '../prizePath.data';

/** What the card shows. */
export interface PrizeCard {
  readonly kind: PrizeKind;
  /** The name under the picture ("Rainbow Water", a blaster's or a granny's name; "Coins" for a chest). */
  readonly name: string;
  /** The blaster's id (the stronger one when two are given), the granny's or the paint's id. */
  readonly blasterId: string | null;
  readonly grannyId: string | null;
  readonly paintId: string | null;
  /** Coins the prize paid, shown rising out of the card. */
  readonly coins: number;
}

/** The card for `prize`, given what the haul paid and the blasters it added. */
export function prizeCard(prize: PrizeContents, haul: PrizeHaul): PrizeCard {
  const blasterId = haul.blasterIds[haul.blasterIds.length - 1] ?? null;
  const granny = GRANNY_LADDER_DEFS.find((g) => g.id === prize.grannyId);
  const paint = PAINTS.find((p) => p.id === prize.paintId);
  const blaster = GUN_LADDER.find((g) => g.id === blasterId);
  const names: Record<PrizeKind, string> = {
    blaster: blaster?.name ?? 'New blaster',
    paint: paint?.name ?? 'New water',
    granny: granny?.name ?? 'New granny',
    golden: 'Golden musician',
    coins: 'Coins',
  };
  return {
    kind: prize.kind,
    name: names[prize.kind],
    blasterId: prize.kind === 'blaster' ? blasterId : null,
    grannyId: prize.kind === 'granny' ? (prize.grannyId ?? null) : null,
    paintId: prize.kind === 'paint' ? (prize.paintId ?? null) : null,
    coins: haul.coins,
  };
}
