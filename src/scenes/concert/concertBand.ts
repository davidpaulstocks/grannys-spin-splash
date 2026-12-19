/**
 * The Concert's band from the scene's side: how a place opens (its musicians already playing), how
 * a musician is added (the others slide to the new layout, the newcomer pops in with a ring, its
 * colour and its entrance call) and how a seat is bought from the bank.
 */

import { wallAreaFor } from '../../entities/world/wallBuilder';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import type { BankStore, ConcertBank } from './ConcertBank';
import type { ConcertEconomy } from './concertEconomy.types';
import type { ConcertKit } from './concertKit.types';
import {
  CONCERT_WALL_ACT,
  NEWCOMER_HOLD_MS,
  NEWCOMER_SPEED,
  OPENING_HOLD_MS,
  OPENING_SPEED,
} from './concertPlay.data';
import { OPENING_SEATS, WARM_OPENING_SPEED } from './concert.data';
import { openingSeatsFor } from './concertRules';
import { addSeat } from './concertState';
import { ghostReserve } from './ghostReserve';
import { planNextGhost } from './ghostSlot';
import { restoreBand } from './resume/concertResume';
import { celebrateSeat } from './SeatCelebration';

export { ghostReserve };

/** The place opens with its musicians already playing and in colour, so coins fly from the first frame. */
export function warmOpening(kit: ConcertKit): void {
  // Places 2 to 5 open with a warmed-up band playing quietly, so the first padlock is close.
  const warm = openingSeatsFor(kit.wall.world.id) > OPENING_SEATS;
  for (const spinner of kit.wall.spinners) {
    spinner.warmTo(warm ? WARM_OPENING_SPEED : OPENING_SPEED, OPENING_HOLD_MS);
    kit.bloom?.preOpen(spinner);
  }
  // After a turn of the phone the band picks up at the speeds it had, so the colour stays.
  restoreBand(kit.wall.spinners);
}

/** One more musician on stage, up to `total`: true when one was added. */
export function growBand(kit: ConcertKit, total: number): boolean {
  const seat = kit.wall.spinners.length;
  if (seat >= total) return false;
  // The next empty chair will stand elsewhere than the one just filled (ghostSlot.ts).
  if (seat + 1 < total) planNextGhost(kit.wall.world.id, wallAreaFor(kit.wall.world), seat + 1);
  kit.wall.layOut(seat + 1, CONCERT_WALL_ACT, ghostReserve(seat + 1, total));
  kit.meter.reset();
  // The others slowing as they slide is not the player's doing: no groove is lost for a moment.
  kit.pay.graceFrom(kit.scene.time.now);
  const newcomer = kit.wall.spinners[seat];
  if (!newcomer) return false;
  newcomer.warmTo(NEWCOMER_SPEED, NEWCOMER_HOLD_MS);
  kit.bloom?.surge(seat, kit.scene.time.now);
  celebrateSeat(kit, newcomer, seat);
  // A first splash on a musician not yet heard is its wake-up call (the orchestra's EntranceDirector).
  audioOrchestra.onSpinnerHit(seat);
  return true;
}

/** What a seat purchase needs. */
export interface SeatPurchase {
  readonly kit: ConcertKit;
  readonly bank: ConcertBank;
  readonly store: BankStore;
  readonly economy: ConcertEconomy;
  readonly placeId: string;
  readonly totalSeats: number;
  /** False gives the seat for nothing (the dev tools, a prize). */
  readonly charge: boolean;
}

/** Adds the next musician to the place, paid from the bank when `charge`: saved at once; true when added. */
export function takeSeat(p: SeatPurchase): boolean {
  const seated = p.kit.wall.spinners.length;
  if (seated >= p.totalSeats) return false;
  if (p.charge && !p.bank.spend(p.economy.seatPrice(p.placeId, seated + 1))) return false;
  p.store.save(addSeat(p.store.load(), p.placeId));
  return growBand(p.kit, p.totalSeats);
}
