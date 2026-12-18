/**
 * Coins that sing (pure, unit-tested): each coin landing in the counter plays the next note up the
 * band's own scale, so a shower of coins climbs a run in the key. The run starts again after a
 * pause in the coins, and never sounds more than one note every quarter second so the mix stays clear.
 */

import { pitchClass, scaleDegree, type Mode } from './theory';

/** Where the ladder's first note sits at or above (the chime role's usual floor). */
export const COIN_LADDER_FLOOR = 72;
/** Notes in the run: two octaves of the scale, then it holds on the top one. */
export const COIN_LADDER_STEPS = 15;
/** A pause this long without a coin sends the next one back to the bottom. */
export const COIN_RESTART_MS = 1500;
/** The least time between two sounded notes. */
export const COIN_MIN_GAP_MS = 250;

const DEGREES_PER_OCTAVE = 7;
const SEMITONES_PER_OCTAVE = 12;

/** The scale's notes (MIDI), rising from the key's tonic at or above `floor`, `steps` of them. */
export function coinScale(
  tonic: string,
  mode: Mode,
  steps = COIN_LADDER_STEPS,
  floor = COIN_LADDER_FLOOR,
): number[] {
  const tonicClass = pitchClass(tonic);
  return Array.from({ length: steps }, (_, i) => {
    const octave = Math.floor(i / DEGREES_PER_OCTAVE);
    return (
      scaleDegree(tonicClass, mode, (i % DEGREES_PER_OCTAVE) + 1, floor) +
      octave * SEMITONES_PER_OCTAVE
    );
  });
}

/** The climb itself: which note a coin lands on, given when it landed. */
export class CoinLadder {
  private _index = 0;
  private _lastCoinAt = Number.NEGATIVE_INFINITY;
  private _lastSoundAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly _notes: readonly number[]) {}

  /** A coin landed at `nowMs`: the MIDI note to sound, or null when it is too soon after the last one. */
  next(nowMs: number): number | null {
    if (nowMs - this._lastCoinAt >= COIN_RESTART_MS) this._index = 0;
    this._lastCoinAt = nowMs;
    if (nowMs - this._lastSoundAt < COIN_MIN_GAP_MS) return null;
    this._lastSoundAt = nowMs;
    const note = this._notes[Math.min(this._index, this._notes.length - 1)] ?? null;
    this._index++;
    return note;
  }
}
