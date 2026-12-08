/**
 * The three gestures (docs/DRY_SPELL_PLAN.md section 2): each musician on stage is played the way
 * its instrument is played. A bowed or blown part is HELD (rest the stream on it), a struck one
 * is TAPPED (a press in time with the beat) and a strummed or run one is SWEPT (the aim crosses
 * it). Pure and unit-tested: which gesture a seat gets, and every number of how each one fills,
 * how a tap on the beat becomes a PERFECT and a combo, and how a crossing becomes speed.
 */

import type { InstrumentId, Part } from '../../audio/orchestra/score.types';

export type Gesture = 'hold' | 'tap' | 'sweep';

/** Every gesture, in the order a player is taught them. */
export const GESTURES: readonly Gesture[] = ['hold', 'tap', 'sweep'];

/** Struck instruments that are strummed or run rather than hit: they are swept. */
export const SWEEP_INSTRUMENTS: readonly InstrumentId[] = [
  'harp',
  'bell_tree',
  'jazz_guitar',
  'syn_pluck',
];
/** The glockenspiel is swept only when its part runs: this many notes in a bar or more. */
export const GLOCK_SWEEP_MIN_NOTES = 8;

/**
 * How much of the usual water-stream fill each gesture gets. A struck or swept instrument took 0.35
 * and 0.25 until Poki's first playtest of the show (2026-12-08): newcomers only point, three of the
 * Garden's first four instruments are struck or swept, and they could not get the band going. The
 * stream now works on everything; the right gesture is quicker, not required.
 */
export const STREAM_FILL: Readonly<Record<Gesture, number>> = { hold: 1, tap: 0.7, sweep: 0.7 };
/** How much of the usual tap-blast boost each gesture gets (a sweep is not meant to be tapped, but a tap is never wasted). */
export const BLAST_FILL: Readonly<Record<Gesture, number>> = { hold: 0.25, tap: 1.25, sweep: 0.35 };

/** A blast within this share of a beat, either side of it, is PERFECT. */
export const PERFECT_WINDOW = 0.16;
/** A PERFECT doubles the blast's boost. */
export const PERFECT_BOOST = 2;
/** The combo ends after this many beats with no PERFECT. */
export const COMBO_RESET_BEATS = 2;

/** A crossing must travel at least this many radii inside the instrument's disc. */
export const SWEEP_MIN_RADII = 1;
/** Speed a crossing adds: a slow one adds BASE, a fast one MAX. */
export const SWEEP_GAIN_BASE = 30;
export const SWEEP_GAIN_MAX = 45;
/** The aim's speed in px a second at which a crossing gets the base gain, and at which it gets the most. */
export const SWEEP_SLOW_PX_S = 250;
export const SWEEP_FAST_PX_S = 1200;

/** An instrument takes at most one arrival (the aim entering its disc) in this many ms. */
export const ARRIVE_COOLDOWN_MS = 180;
/** The aim is only counted as having left an instrument once it is this many radii out (the disc breathes when struck). */
export const ARRIVE_LEAVE_RADII = 1.2;

/** The tap teaching: it runs until this many taps have been made in all, and after that only if a whole act passes with none. */
export const TAUGHT_TAPS = 12;
/** The aim must rest on or near a struck instrument this long, ms, without a tap, before the hand shows how. */
export const TAP_IDLE_MS = 2500;
/** A tap counts as on a struck instrument within its radius plus this many px (the ring and a little more). */
export const TAP_NEAR_MARGIN = 28;
/** The aim counts as resting near a struck instrument within its radius plus this many px (for the hint). */
export const TAP_HINT_MARGIN = 40;

/** How many notes a bar of notation plays: its tokens that are not rests or holds, tones joined by + counting once. */
export function notesInBar(bar: string): number {
  return bar.split(/\s+/).filter((token) => token.length > 0 && token !== '.' && token !== '-')
    .length;
}

/** The gesture a seat is played with. */
export function gestureOf(part: Pick<Part, 'instrument' | 'sustain' | 'bars'>): Gesture {
  if (part.sustain === true) return 'hold';
  if (SWEEP_INSTRUMENTS.includes(part.instrument)) return 'sweep';
  if (
    part.instrument === 'glock' &&
    part.bars.some((b) => notesInBar(b) >= GLOCK_SWEEP_MIN_NOTES)
  ) {
    return 'sweep';
  }
  return 'tap';
}

/** The share of the usual stream fill a musician of this gesture gets. */
export function streamFill(gesture: Gesture): number {
  return STREAM_FILL[gesture];
}

/** The multiplier on a tap blast for this gesture, doubled when the blast was PERFECT. */
export function blastFill(gesture: Gesture, perfect: boolean): number {
  return BLAST_FILL[gesture] * (perfect ? PERFECT_BOOST : 1);
}

/** How far a beat phase (0 to 1) is from the nearest beat, as a share of a beat (0 to 0.5). */
export function beatOffset(phase: number): number {
  const p = phase - Math.floor(phase);
  return Math.min(p, 1 - p);
}

/** True when a blast at beat phase `phase` is within the PERFECT window of a beat. */
export function isPerfect(phase: number): boolean {
  return beatOffset(phase) <= PERFECT_WINDOW;
}

/** True when `sinceLastPerfectMs` is long enough, at this beat length, that the combo is over. */
export function comboExpired(sinceLastPerfectMs: number, beatMs: number): boolean {
  return sinceLastPerfectMs > COMBO_RESET_BEATS * beatMs;
}

/** What a PERFECT at combo `combo` pays: the combo times one full-speed pay tick of that instrument. */
export function perfectCoins(combo: number, fullTick: number): number {
  return Math.max(0, Math.round(combo * fullTick));
}

/** The speed a crossing adds when the aim crossed at `pxPerSecond`: SWEEP_GAIN_BASE, rising to SWEEP_GAIN_MAX for a fast one. */
export function sweepGain(pxPerSecond: number): number {
  const span = SWEEP_FAST_PX_S - SWEEP_SLOW_PX_S;
  const t = Math.min(1, Math.max(0, (pxPerSecond - SWEEP_SLOW_PX_S) / span));
  return SWEEP_GAIN_BASE + (SWEEP_GAIN_MAX - SWEEP_GAIN_BASE) * t;
}

/** A seat's part from a score, by seat index: the line-up's order. */
export function partAt(
  score: { readonly lineup: readonly string[]; readonly seats: readonly Part[] },
  index: number,
): Part | null {
  const id = score.lineup[index];
  return score.seats.find((seat) => seat.id === id) ?? null;
}

/** The gesture of each of the first `count` seats of a score (a seat with no part is held). */
export function gesturesFor(
  score: { readonly lineup: readonly string[]; readonly seats: readonly Part[] },
  count: number,
): Gesture[] {
  return Array.from({ length: count }, (_, i) => {
    const part = partAt(score, i);
    return part ? gestureOf(part) : 'hold';
  });
}
