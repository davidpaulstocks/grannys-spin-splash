/**
 * The Concert's rules (pure, unit-tested): how many seats a place has, where its padlocks sit,
 * which buy buttons show, how a place opens and which place comes next.
 */

import { WORLD_DEFS } from '../../entities/world/world.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { fullBand } from '../show/showRules';
import {
  BLASTER_KEEP_SHARE,
  CRATE_ANTICIPATION_SHARE,
  BLASTER_SHOW_SHARE,
  FIRST_PLACE_PADLOCK_SHARES,
  FORGIVEN_MUSICIANS,
  FORGIVEN_WHILE_BROKEN_AT_MOST,
  OPENING_SEATS,
  WARM_OPENING_FIRST_PLACE,
  WARM_OPENING_LAST_PLACE,
  WARM_OPENING_SEATS,
  PADLOCK_SHARES,
  PADLOCKS,
  SEATS_FIRST_PLACES,
  SEATS_STEP_EVERY,
} from './concert.data';

/** The musicians a place's Concert seats in all: its table size, never above its world's full band. */
export function seatsFor(placeId: string): number {
  const index = MAP_PLACES.findIndex((p) => p.id === placeId);
  if (index < 0) return SEATS_FIRST_PLACES[0];
  const table =
    index < SEATS_FIRST_PLACES.length
      ? SEATS_FIRST_PLACES[index]
      : SEATS_FIRST_PLACES[SEATS_FIRST_PLACES.length - 1] +
        Math.floor((index - SEATS_FIRST_PLACES.length) / SEATS_STEP_EVERY) +
        1;
  const world = WORLD_DEFS.find((w) => w.id === placeId);
  return world ? Math.min(table, fullBand(world)) : table;
}

/** The shares of a place's seats at which its first two padlocks come due: lower in the first place, the newcomer's first. */
function padlockShares(placeId?: string): readonly [number, number] {
  return placeId !== undefined && placeId === MAP_PLACES[0]?.id
    ? FIRST_PLACE_PADLOCK_SHARES
    : PADLOCK_SHARES;
}

/** The band sizes at which the three padlocks come due: a share of the seats for the first two (the first place asks less), then all of them. */
export function padlockMilestones(
  seats: number,
  placeId?: string,
): readonly [number, number, number] {
  const n = Math.max(1, Math.floor(seats));
  const [a, b] = padlockShares(placeId);
  return [Math.ceil(n * a), Math.ceil(n * b), n];
}

/** The band size the next padlock waits for, or null when every padlock is broken. */
export function nextMilestone(
  seats: number,
  padlocksBroken: number,
  placeId?: string,
): number | null {
  const marks = padlockMilestones(seats, placeId);
  return padlocksBroken >= PADLOCKS ? null : marks[Math.max(0, padlocksBroken)];
}

/**
 * True when a band of `playing` musicians (at full speed) out of `seated` should break the next
 * padlock. `forgive` lets that many musicians be missing (one, until the player has broken a
 * padlock themselves).
 */
export function padlockDue(
  fullBandSize: number,
  seated: number,
  playing: number,
  padlocksBroken: number,
  placeId?: string,
  forgive = 0,
): boolean {
  const mark = nextMilestone(fullBandSize, padlocksBroken, placeId);
  return mark !== null && seated >= mark && playing >= Math.max(1, seated - forgive);
}

/** Musicians a padlock forgives: `FORGIVEN_MUSICIANS` until the player has earned a padlock (the promise flash's gift is the first), then none. */
export function forgivenFor(padlocksBrokenEver: number): number {
  return padlocksBrokenEver > FORGIVEN_WHILE_BROKEN_AT_MOST ? 0 : FORGIVEN_MUSICIANS;
}

export interface BuyBarInputs {
  /** Coins in the bank. */
  readonly coins: number;
  /** The price of the next blaster, or null when every blaster is owned. */
  readonly nextBlasterPrice: number | null;
  /** Padlocks broken in this place. */
  readonly padlocks: number;
  /** Bandleaders freed so far across the journey. */
  readonly freed: number;
  /** True once the BLASTER button has been shown to this player, so it never goes away again. */
  readonly blasterSeen: boolean;
}

export interface BuyBarShown {
  readonly musician: boolean;
  readonly blaster: boolean;
}

/**
 * Which buy buttons show: MUSICIAN always; the blaster crate only once most of its price is held
 * (a crate far out of reach is frustrating, 2026-12-18), and then it stays unless the bank falls well short again.
 */
export function buyBarShown(i: BuyBarInputs): BuyBarShown {
  const blaster =
    i.nextBlasterPrice !== null &&
    i.coins >= i.nextBlasterPrice * (i.blasterSeen ? BLASTER_KEEP_SHARE : BLASTER_SHOW_SHARE);
  return { musician: true, blaster };
}

export interface CrateOpenInputs {
  /** Coins in the bank. */
  readonly coins: number;
  /** The price of the next blaster, or null when every blaster is owned. */
  readonly price: number | null;
  /** The pause after the last blaster is still running. */
  readonly paused: boolean;
  /** The place is complete (its prize waits for the bus), the bus or a climax is on, or the scene is leaving. */
  readonly blockedByPlaceEnd: boolean;
  /** A purchase lock is held. */
  readonly locked?: boolean;
}

/**
 * The one rule for the blaster crate on the wall: it exists, and can be targeted, only when it can be opened
 * right now (owner, 2026-12-19: a chest shown before it can be had is a chest he cannot open).
 */
export function crateOpenable(i: CrateOpenInputs): boolean {
  return (
    i.price !== null && i.coins >= i.price && !i.paused && !i.blockedByPlaceEnd && i.locked !== true
  );
}

/**
 * True when the coin counter should glow gold once: the bank has just reached the share
 * `CRATE_ANTICIPATION_SHARE` of the next blaster's price (and no blocker is on), and it has not
 * glowed for this price yet (`glowedFor`). Nothing persistent is ever drawn for it.
 */
export function counterGlowDue(i: CrateOpenInputs, glowedFor: number | null): boolean {
  if (i.price === null || i.price <= 0 || i.paused || i.blockedByPlaceEnd || i.locked === true)
    return false;
  return i.coins >= i.price * CRATE_ANTICIPATION_SHARE && glowedFor !== i.price;
}

/** The musicians a place opens with: one in the Garden, three already warm in places 2 to 5, one after. */
export function openingSeatsFor(placeId: string): number {
  const index = MAP_PLACES.findIndex((p) => p.id === placeId);
  const warm = index >= WARM_OPENING_FIRST_PLACE && index <= WARM_OPENING_LAST_PLACE;
  return Math.min(seatsFor(placeId), warm ? WARM_OPENING_SEATS : OPENING_SEATS);
}

/** The state a place's Concert opens in: one musician playing on a fresh place, or what was saved. */
export function openingState(
  placeId: string,
  saved: { readonly seats: number; readonly padlocks: number } | undefined,
): { seats: number; padlocks: number } {
  const total = seatsFor(placeId);
  const opening = openingSeatsFor(placeId);
  if (!saved) return { seats: opening, padlocks: 0 };
  const padlocks = Math.min(PADLOCKS, Math.max(0, Math.floor(saved.padlocks)));
  const seats = padlocks >= PADLOCKS ? total : Math.min(total, Math.max(opening, saved.seats));
  return { seats, padlocks };
}

/** The place after `placeId` on the journey, or null after the last (the Grand Finale follows). */
export function nextPlaceId(placeId: string): string | null {
  const index = MAP_PLACES.findIndex((p) => p.id === placeId);
  return index < 0 ? null : (MAP_PLACES[index + 1]?.id ?? null);
}

/** What the visitor schedule needs from a place: its position, its band and whether its last padlock is next. */
export function scheduleInputs(
  placeId: string,
  seated: number,
  padlocks: number,
): { placeIndex: number; seated: number; lastPadlockDue: boolean } {
  const placeIndex = Math.max(
    0,
    MAP_PLACES.findIndex((p) => p.id === placeId),
  );
  return { placeIndex, seated, lastPadlockDue: padlocks === PADLOCKS - 1 };
}
