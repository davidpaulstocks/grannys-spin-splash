/** The guest stars' rules (pure, no Phaser): who comes where, when, and what a visit goes through. */

import type { SaveData } from '../../../types/save';
import {
  GUEST_ARRIVE_MS,
  GUEST_BOOK_MS,
  GUEST_BOOK_TAPS,
  GUEST_BOOK_WATER_MS,
  GUEST_BOW_MS,
  GUEST_ENCORE_MS,
  GUEST_ENCORE_OFFER_MS,
  GUEST_FIRST_MS,
  GUEST_GAP_MAX_MS,
  GUEST_GAP_MIN_MS,
  GUEST_SHRUG_MS,
  GUEST_SOLO_MS,
  GUESTS,
  type GuestDef,
} from './guest.data';

/** A random number in [0, 1). */
export type Rng = () => number;

/** Guests that may visit `placeId`: those that list it, or every guest when none does. */
export function guestsFor(placeId: string): readonly GuestDef[] {
  const here = GUESTS.filter((g) => g.towns.includes(placeId));
  return here.length > 0 ? here : GUESTS;
}

/** The guest to send: one not yet met if the place has any, else any of its guests. */
export function pickGuest(placeId: string, met: readonly string[], rng: Rng): GuestDef {
  const here = guestsFor(placeId);
  const unseen = here.filter((g) => !met.includes(g.id));
  const pool = unseen.length > 0 ? unseen : here;
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))] as GuestDef;
}

/** When the next guest is due: the first after `GUEST_FIRST_MS` of play, then every 160 to 220 s after the last arrival. */
export class GuestSchedule {
  private _dueMs: number = GUEST_FIRST_MS;

  public constructor(private readonly _rng: Rng) {}

  /** True once `playMs` has reached the due time. */
  public isDue(playMs: number): boolean {
    return playMs >= this._dueMs;
  }

  /** A guest arrived at `playMs`: the next is due a gap later. */
  public arrived(playMs: number): void {
    this._dueMs = playMs + GUEST_GAP_MIN_MS + this._rng() * (GUEST_GAP_MAX_MS - GUEST_GAP_MIN_MS);
  }

  /** The play time the next guest is due (ms). */
  public get dueMs(): number {
    return this._dueMs;
  }
}

export type GuestPhase = 'arriving' | 'waiting' | 'solo' | 'bow' | 'shrug' | 'done';

/** What a visit reports as it moves on. */
export type GuestEvent = 'arrived' | 'booked' | 'soloEnd' | 'left';

/** One visit: arrives, waits 6 s to be booked, plays a 15 s solo, bows (or shrugs and leaves). */
export class GuestVisit {
  private _phase: GuestPhase = 'arriving';
  private _phaseMs = 0;
  private _water = 0;
  private _taps = 0;
  private _soloMs: number = GUEST_SOLO_MS;
  private _encored = false;
  private _booked = false;

  /** The phase now. */
  public get phase(): GuestPhase {
    return this._phase;
  }

  /** Milliseconds into the phase. */
  public get phaseMs(): number {
    return this._phaseMs;
  }

  /** Booked (the solo has begun or is over). */
  public get booked(): boolean {
    return this._booked;
  }

  /** Milliseconds of the solo left (0 outside it). */
  public get soloLeftMs(): number {
    return this._phase === 'solo' ? Math.max(0, this._soloMs - this._phaseMs) : 0;
  }

  /** Milliseconds of booking time left (0 outside the waiting phase). */
  public get bookLeftMs(): number {
    return this._phase === 'waiting' ? Math.max(0, GUEST_BOOK_MS - this._phaseMs) : 0;
  }

  /** The Encore button may show: in the last stretch of a solo, and only once per guest. */
  public get encoreOffer(): boolean {
    return this._phase === 'solo' && !this._encored && this.soloLeftMs <= GUEST_ENCORE_OFFER_MS;
  }

  /** Water has landed on the guest (ms of stream); counts only while it waits to be booked. */
  public addWater(ms: number): void {
    if (this._phase === 'waiting') this._water += ms;
  }

  /** A press on the guest; counts only while it waits to be booked. */
  public tap(): void {
    if (this._phase === 'waiting') this._taps += 1;
  }

  /** A video was watched: the solo runs on 15 s more. False when not on offer. */
  public encore(): boolean {
    if (!this.encoreOffer) return false;
    this._encored = true;
    this._soloMs += GUEST_ENCORE_MS;
    return true;
  }

  /** Moves the visit on by `ms`; returns what happened (in order). */
  public advance(ms: number): GuestEvent[] {
    const events: GuestEvent[] = [];
    this._phaseMs += ms;
    if (this._phase === 'arriving' && this._phaseMs >= GUEST_ARRIVE_MS) {
      this._to('waiting', this._phaseMs - GUEST_ARRIVE_MS);
      events.push('arrived');
    }
    if (this._phase === 'waiting') {
      if (this._water >= GUEST_BOOK_WATER_MS || this._taps >= GUEST_BOOK_TAPS) {
        this._booked = true;
        this._to('solo', 0);
        events.push('booked');
      } else if (this._phaseMs >= GUEST_BOOK_MS) this._to('shrug', this._phaseMs - GUEST_BOOK_MS);
    }
    if (this._phase === 'solo' && this._phaseMs >= this._soloMs) {
      this._to('bow', this._phaseMs - this._soloMs);
      events.push('soloEnd');
    }
    if (this._phase === 'bow' && this._phaseMs >= GUEST_BOW_MS) {
      this._to('done', 0);
      events.push('left');
    }
    if (this._phase === 'shrug' && this._phaseMs >= GUEST_SHRUG_MS) {
      this._to('done', 0);
      events.push('left');
    }
    return events;
  }

  private _to(phase: GuestPhase, carryMs: number): void {
    this._phase = phase;
    this._phaseMs = carryMs;
  }
}

/** The save with guest `id` added to the signed photos (once). */
export function recordGuestMet(save: SaveData, id: string): SaveData {
  const met = save.guestsMet ?? [];
  return met.includes(id) ? save : { ...save, guestsMet: [...met, id] };
}
