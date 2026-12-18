/** What the buy bar can offer right now and which buttons show (pure: it reads a save and the economy). */

import { GUN_DEFS, GUN_LADDER } from '../../entities/gun/gun.data';
import type { SaveData } from '../../types/save';
import { HELPER_LEVEL_MAX } from './concert.data';
import type { ConcertEconomy } from './concertEconomy.types';
import { buyBarShown, type BuyBarShown } from './concertRules';
import { freedCount, placeState } from './concertState';

export type BuyKind = 'seat' | 'blaster' | 'helper';

/** The next blaster up the ladder: its id, its rung and its price. */
export interface BlasterOffer {
  readonly gunId: string;
  readonly rung: number;
  readonly price: number;
}

/** Each thing that can be bought, or null when there is nothing left of that kind to buy. */
export interface BuyOffers {
  /** The next musician's price, null once the band is full. */
  readonly seat: number | null;
  readonly blaster: BlasterOffer | null;
  /** The next helper level's price, null at the top level. */
  readonly helper: number | null;
}

/** The first blaster on the ladder the player does not own, with its rung (index on the ladder, at least 1). */
export function nextBlasterOf(save: SaveData): { gunId: string; rung: number } | null {
  const next = GUN_DEFS.find((g) => !save.unlockedGuns.includes(g.id));
  if (!next) return null;
  return {
    gunId: next.id,
    rung: Math.max(
      1,
      GUN_LADDER.findIndex((g) => g.id === next.id),
    ),
  };
}

/** What can be bought in `placeId` with `seated` of `total` musicians on stage. */
export function buyOffers(
  save: SaveData,
  placeId: string,
  seated: number,
  total: number,
  economy: ConcertEconomy,
): BuyOffers {
  const next = nextBlasterOf(save);
  const level = save.concertHelperLevel ?? 0;
  return {
    seat: seated < total ? economy.seatPrice(placeId, seated + 1) : null,
    blaster: next ? { ...next, price: economy.blasterPrice(next.rung) } : null,
    helper: level < HELPER_LEVEL_MAX ? economy.helperPrice(placeId, level) : null,
  };
}

/** Which buttons show: the rules of `buyBarShown`, less any kind with nothing to buy. */
export function shownFor(
  save: SaveData,
  placeId: string,
  coins: number,
  offers: BuyOffers,
  blasterSeen: boolean,
): BuyBarShown {
  const shown = buyBarShown({
    coins,
    nextBlasterPrice: offers.blaster?.price ?? null,
    padlocks: placeState(save, placeId).padlocks,
    freed: freedCount(save),
    blasterSeen,
  });
  return {
    musician: shown.musician && offers.seat !== null,
    blaster: shown.blaster && offers.blaster !== null,
    helper: shown.helper && offers.helper !== null,
  };
}

/** What `kind` costs now, or null when it is not on offer. */
export function priceOf(offers: BuyOffers, kind: BuyKind): number | null | undefined {
  return kind === 'seat' ? offers.seat : kind === 'helper' ? offers.helper : offers.blaster?.price;
}
