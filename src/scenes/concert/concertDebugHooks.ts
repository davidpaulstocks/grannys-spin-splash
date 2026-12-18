/**
 * What the dev tools (`window.__concertDebug`, installed by src/dev/concertDebug.ts) may do to a
 * running Concert, kept out of the scene itself.
 */

import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import type { ConcertBank } from './ConcertBank';
import type { ConcertKit } from './concertKit.types';
import type { ConcertRun } from './concertFrame';

/** What can be bought. Only `seat` exists in the skeleton; the buy bar (B4) adds the others. */
export type ConcertBuyKind = 'seat' | 'blaster' | 'helper';

/** What `state()` reports. */
export interface ConcertDebugState {
  readonly place: string;
  /** Musicians on stage and the seats the place has in all. */
  readonly seats: number;
  readonly totalSeats: number;
  readonly padlocks: number;
  /** Coins in the bank (saved and not yet saved), and earned this visit. */
  readonly bank: number;
  readonly earned: number;
  /** The first input has happened; Poki has been told gameplay is live. */
  readonly started: boolean;
  readonly live: boolean;
  readonly frenzy: boolean;
  /** The groove multiplier, 1 to 5. */
  readonly groove: number;
  /** Each musician on stage: where it is, how visible and its charge (0 to 1). */
  readonly musicians: readonly {
    readonly seat: number;
    readonly x: number;
    readonly y: number;
    readonly alpha: number;
    readonly charge: number;
  }[];
  /** Water particles in flight. */
  readonly water: number;
}

/** The console's hands on the Concert. */
export interface ConcertDebugHooks {
  state(): ConcertDebugState;
  /** Coins straight into the bank. */
  give(coins: number): void;
  /** Buys from the bank as the buy bar would; true when bought. */
  buy(kind: ConcertBuyKind): boolean;
  /** Every musician on stage to full speed. */
  fullBand(): void;
}

/** Builds the hooks over the Concert's kit; `buy` is the scene's own purchase. */
export function makeConcertDebugHooks(
  kit: ConcertKit,
  run: ConcertRun,
  bank: ConcertBank,
  buy: (kind: ConcertBuyKind) => boolean,
): ConcertDebugHooks {
  return {
    state: () => ({
      place: run.placeId,
      seats: kit.wall.spinners.length,
      totalSeats: run.totalSeats,
      padlocks: run.padlocks,
      bank: bank.coins,
      earned: kit.pay.coins,
      started: run.started,
      live: run.live,
      frenzy: kit.frenzy.active,
      groove: kit.pay.groove.level,
      musicians: kit.wall.spinners.map((s, seat) => ({
        seat,
        x: Math.round(s.x),
        y: Math.round(s.y),
        alpha: s.alpha,
        charge: s.playingSpeed / MAX_SPINNER_SPEED,
      })),
      water: kit.pool.countActive(true),
    }),
    give: (coins) => bank.give(coins),
    buy,
    fullBand: () => {
      for (const spinner of kit.wall.spinners) spinner.maxOut();
    },
  };
}
