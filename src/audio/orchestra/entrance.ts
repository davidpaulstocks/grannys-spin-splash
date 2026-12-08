/**
 * The rules of a musician's entrance: how busy the band is, how hard the
 * entrance leans on that, and the queue that keeps two entrances from
 * ducking the band on top of each other. Pure (no Web Audio), so it is all
 * unit-tested; `EntranceDirector` turns its decisions into sound.
 */

import {
  BUSY_FROM_SHARE,
  BUSY_FULL_SHARE,
  ENTRANCE_CALL_CEILING,
  ENTRANCE_CALL_GAIN,
  ENTRANCE_CALL_KNEE,
  ENTRANCE_DUCK,
  ENTRANCE_DUCK_ATTACK_SECONDS,
  ENTRANCE_HOLD_BEATS,
  ENTRANCE_MAX_QUEUED,
  ENTRANCE_RELEASE_BEATS,
  SPOTLIGHT_DUCK_BUSY,
  SPRAY_BUSY_LIFT,
  SPRAY_OCTAVE_FROM_BUSY,
  SPRAY_OCTAVE_SEMITONES,
  SPRAY_TOP_MIDI,
} from './entrance.data';

/** One entrance as the signal path takes it (see `OrchestraGraph.entrance`). */
export interface EntrancePlan {
  readonly time: number;
  /** The level the rest of the band dips to; 1 leaves it alone. */
  readonly level: number;
  readonly attackSeconds: number;
  readonly holdSeconds: number;
  readonly releaseSeconds: number;
  /** The newcomer's lift and how long it takes to ease back. */
  readonly lift: number;
  readonly liftSeconds: number;
  /** Channel ids left out of the dip. */
  readonly exempt: readonly string[];
}
export type EntranceKind = 'in' | 'full';

/** An entrance as scheduled, for the picture to time itself to. */
export interface EntranceEvent {
  readonly seat: number;
  readonly kind: EntranceKind;
  /** Audio-clock time the call or flourish sounds. */
  readonly time: number;
  /** How busy the band was when the entrance was asked for, 0 to 1 (`busyScale`). */
  readonly busy: number;
  /** Whether this entrance dips the rest of the band (false for the overflow beyond the queue). */
  readonly duck: boolean;
}

/** The share of the band that is playing, 0 to 1, not counting the newcomer `except` (or -1 for none). */
export function playingShare(charges: readonly number[], except = -1): number {
  if (charges.length === 0) return 0;
  const playing = charges.filter((charge, seat) => seat !== except && charge > 0).length;
  return playing / charges.length;
}

/** How busy a band that share is playing is, 0 to 1: nothing below a quarter, full from three quarters. */
export function busyScale(share: number): number {
  const span = BUSY_FULL_SHARE - BUSY_FROM_SHARE;
  return Math.min(1, Math.max(0, (share - BUSY_FROM_SHARE) / span));
}

/** The level the rest of the band dips to at this busyness: 1 (no dip) for a sparse band, `ENTRANCE_DUCK` for a busy one. */
export function entranceDuckLevel(busy: number): number {
  return 1 - (1 - ENTRANCE_DUCK) * busy;
}

/** How many times today's wake-call gain the call plays at: 1 for a sparse band, `ENTRANCE_CALL_GAIN` for a busy one. */
export function callGainMultiplier(busy: number): number {
  return 1 + (ENTRANCE_CALL_GAIN - 1) * busy;
}

/** Leaves gains up to the knee alone and squeezes the ones above it smoothly toward the ceiling. */
export function softLimit(gain: number): number {
  if (gain <= ENTRANCE_CALL_KNEE) return gain;
  const room = ENTRANCE_CALL_CEILING - ENTRANCE_CALL_KNEE;
  return ENTRANCE_CALL_KNEE + room * Math.tanh((gain - ENTRANCE_CALL_KNEE) / room);
}

/** The multiple a spray note on an already-playing musician is lifted by: 1 for a sparse band, `SPRAY_BUSY_LIFT` for a busy one. */
export function sprayLift(busy: number): number {
  return 1 + (SPRAY_BUSY_LIFT - 1) * busy;
}

/** The spray note's pitch: an octave up on a busy band when the instrument can reach it; 0 (unpitched) stays 0. */
export function sprayPitch(midi: number, busy: number): number {
  if (midi <= 0 || busy < SPRAY_OCTAVE_FROM_BUSY) return midi;
  const up = midi + SPRAY_OCTAVE_SEMITONES;
  return up <= SPRAY_TOP_MIDI ? up : midi;
}

/** The level the spotlight dips the rest of the band to: `small` for a sparse band, deeper for a busy one. */
export function spotlightDuckLevel(small: number, busy: number): number {
  return small - (small - SPOTLIGHT_DUCK_BUSY) * busy;
}

/** How long one entrance duck lasts, from its start to the band being back, at a beat length. */
export function duckSeconds(beatSeconds: number): number {
  return (
    ENTRANCE_DUCK_ATTACK_SECONDS + (ENTRANCE_HOLD_BEATS + ENTRANCE_RELEASE_BEATS) * beatSeconds
  );
}

/** The channels an entrance leaves out of its duck: the newcomer's own (`seat:N`, `spray:N`). */
export function exemptChannels(seatChannelId: string, sprayChannelId: string): readonly string[] {
  return [seatChannelId, sprayChannelId];
}

interface Waiting {
  readonly seat: number;
  readonly kind: EntranceKind;
  readonly asked: number;
  readonly busy: number;
}

/**
 * Lets one entrance duck the band at a time. An entrance asked for while one
 * sounds waits for the next beat after it (up to three wait); one beyond that
 * plays its call without a duck. Frenzy cancels the waiting ones.
 */
export class EntrancePlanner {
  private _queue: Waiting[] = [];
  private _busyUntil = -Infinity;
  private _origin = 0;
  private _beat = 1;

  /** The beat grid queued entrances land on: the clock's origin and a beat's length. */
  setGrid(origin: number, beatSeconds: number): void {
    this._origin = origin;
    this._beat = beatSeconds;
  }

  /** Forgets everything: a new round. */
  reset(): void {
    this._queue = [];
    this._busyUntil = -Infinity;
  }

  /** How many entrances are waiting. */
  get waiting(): number {
    return this._queue.length;
  }

  /**
   * An entrance asked for, to sound at `time`. Returns it to play now (with
   * its duck, or without when the queue is full) or null when it was queued.
   */
  request(seat: number, kind: EntranceKind, time: number, busy: number): EntranceEvent | null {
    if (this._queue.length === 0 && time >= this._busyUntil) {
      this._busyUntil = time + duckSeconds(this._beat);
      return { seat, kind, time, busy, duck: true };
    }
    if (this._queue.length >= ENTRANCE_MAX_QUEUED) return { seat, kind, time, busy, duck: false };
    this._queue.push({ seat, kind, asked: time, busy });
    return null;
  }

  /** The queued entrances whose beat falls before `until`, in order, each now ducking in its turn. */
  release(until: number): EntranceEvent[] {
    const out: EntranceEvent[] = [];
    for (let next = this._queue[0]; next; next = this._queue[0]) {
      const time = this._nextBeat(Math.max(this._busyUntil, next.asked));
      if (time > until) break;
      this._queue.shift();
      this._busyUntil = time + duckSeconds(this._beat);
      out.push({ seat: next.seat, kind: next.kind, time, busy: next.busy, duck: true });
    }
    return out;
  }

  /** Drops the queued entrances (a Splash Frenzy is starting); returns how many. */
  cancelQueued(): number {
    const dropped = this._queue.length;
    this._queue = [];
    return dropped;
  }

  /** The first beat of the grid at or after `time`. */
  private _nextBeat(time: number): number {
    const beats = Math.ceil((time - this._origin) / this._beat - BEAT_EPSILON);
    return this._origin + beats * this._beat;
  }
}

/** Beats are compared to this tolerance so a time exactly on a beat is not pushed a whole beat on by rounding. */
const BEAT_EPSILON = 1e-6;
