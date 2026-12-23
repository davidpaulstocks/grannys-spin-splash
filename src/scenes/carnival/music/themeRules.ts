/**
 * The tune the player plays (pure, unit-tested; docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md). Every splash sounds
 * the next note of Granny's theme in the band's own key, so a child splashing things hears the tune appear one
 * note at a time; splashes quicker than `THEME.runGapMs` (a cascade, a double tap) run up the scale from it,
 * and the tune carries on where it was after them. A note that a limit refused is never counted, and a miss
 * is not a splash, so nothing a player does can break the tune. Each note is fitted to the chord sounding when
 * it lands (a note a semitone above a chord tone leans onto it) and lands on a grid fine enough that it is
 * never more than about 60 ms after the splash.
 */

import type { CompiledSeat } from '../../../audio/orchestra/compiledScore';
import { soloMidi, soloNotes, type SoloNote } from '../../../audio/orchestra/guestSolo';
import { chordIntervals, isInScale, type Chord, type Mode } from '../../../audio/orchestra/theory';
import { LEAD, THEME } from './build.data';
import type { LeadVoice } from './themePlay';

const SEMITONES = 12;
const pcOf = (midi: number): number => ((midi % SEMITONES) + SEMITONES) % SEMITONES;

/** What a splash plays: the theme's next note, or a rung of a run up the scale. */
export type ThemeStep =
  | { readonly kind: 'tune'; readonly index: number; readonly note: SoloNote }
  | { readonly kind: 'run'; readonly rung: number; readonly top: boolean };

/** Where the player is in the theme, and in a run. */
export class ThemeCursor {
  private _index = 0;
  private _lastMs = Number.NEGATIVE_INFINITY;
  private _rung = 0;
  private _base: number | null = null;

  constructor(private readonly _notes: readonly SoloNote[]) {}

  /** What a splash at `nowMs` would play (nothing is counted until `commit`). */
  peek(nowMs: number): ThemeStep {
    if (this._base !== null && nowMs - this._lastMs < THEME.runGapMs) {
      const rung = Math.min(THEME.runRungs, this._rung + 1);
      return { kind: 'run', rung, top: rung === THEME.runRungs };
    }
    const index = this._index % Math.max(1, this._notes.length);
    const note = this._notes[index] ?? { step: 0, steps: 1, degree: 1, octave: 0 };
    return { kind: 'tune', index, note };
  }

  /** The splash's note sounded at `midi`: count it (a tune note moves the theme on and is where the next run starts). */
  commit(step: ThemeStep, midi: number, nowMs: number): void {
    this._lastMs = nowMs;
    if (step.kind === 'tune') {
      this._index++;
      this._rung = 0;
      this._base = midi;
    } else this._rung = step.rung;
  }

  /** The tune note a run climbs from (null before the first note). */
  get base(): number | null {
    return this._base;
  }

  /** How many notes of the theme have been played. */
  get played(): number {
    return this._index;
  }
}

/** The limits on the tune's notes: none closer than `THEME.minGapS` to the last, at most `THEME.perBar` in a bar. */
export class NoteGate {
  private _last = Number.NEGATIVE_INFINITY;
  private _bar = -1;
  private _inBar = 0;

  reset(): void {
    this._last = Number.NEGATIVE_INFINITY;
    this._bar = -1;
    this._inBar = 0;
  }

  /** Whether a note at audio time `time`, in bar `bar`, may sound; counts it when it may. */
  allow(time: number, bar: number): boolean {
    if (time - this._last < THEME.minGapS - 1e-9) return false;
    if (bar !== this._bar) {
      this._bar = bar;
      this._inBar = 0;
    }
    if (this._inBar >= THEME.perBar) return false;
    this._last = time;
    this._inBar++;
    return true;
  }
}

/** Granny's theme for a band whose bar has `stepsPerBar` steps. */
export function themeFor(stepsPerBar: number): readonly SoloNote[] {
  return soloNotes(stepsPerBar);
}

/** The pitch classes of a chord. */
export function chordClasses(ch: Chord): number[] {
  return chordIntervals(ch).map((i) => (ch.root + i) % SEMITONES);
}

/** A note a semitone above a chord tone rubs against it: it leans down onto that tone. Anything else stands. */
export function fitToChord(midi: number, classes: readonly number[]): number {
  const pc = pcOf(midi);
  if (classes.includes(pc)) return midi;
  return classes.includes(pcOf(pc - 1)) ? midi - 1 : midi;
}

/** `rungs` steps up the scale from `base` (a base outside the scale counts its first step to the next scale note). */
export function scaleUp(base: number, rungs: number, tonicPc: number, mode: Mode): number {
  let midi = base;
  for (let i = 0; i < rungs; i++) {
    midi++;
    while (!isInScale(midi, tonicPc, mode)) midi++;
  }
  return midi;
}

/** The pitch of a step: a theme note in the band's key, fitted to the chord; a rung of a run, `rung` scale steps above the tune's last note. */
export function stepMidi(
  step: ThemeStep,
  key: { readonly tonic: string; readonly tonicPc: number; readonly mode: Mode },
  floor: number,
  chord: Chord,
  base: number | null,
): number {
  if (step.kind === 'tune')
    return fitToChord(soloMidi(step.note, key.tonic, key.mode, floor), chordClasses(chord));
  return scaleUp(base ?? floor, step.rung, key.tonicPc, key.mode);
}

/** The fine grid a note lands on: a whole number of parts of a step, each no longer than `THEME.gridMaxS`. */
export function subGrid(stepSeconds: number): number {
  return stepSeconds / Math.max(1, Math.ceil(stepSeconds / THEME.gridMaxS - 1e-9));
}

/** When a splash's note sounds: the first point of the fine grid at or after `earliest` (the clock's origin is step 0). */
export function noteTime(earliest: number, origin: number, stepSeconds: number): number {
  const g = subGrid(stepSeconds);
  return origin + Math.max(0, Math.ceil((earliest - origin) / g - 1e-9)) * g;
}

/** The register the tune sits in: the lead's floor, kept where a phone's speaker plays it well. */
export function themeFloor(leadFloor: number | null): number {
  return Math.min(THEME.floorMax, Math.max(THEME.floorMin, leadFloor ?? THEME.floorMax));
}

/** How long a held lead holds a theme note: its written length, kept between `holdMinS` and `holdMaxS`. */
export function holdFor(steps: number, stepSeconds: number): number {
  return Math.min(THEME.holdMaxS, Math.max(THEME.holdMinS, steps * stepSeconds * 0.9));
}

/** Whether a seat carries a melody: pitched, above the bass, written in scale degrees, long and varied enough to be a tune. */
export function isMelody(seat: CompiledSeat): boolean {
  if (seat.percussive || seat.part.floor < LEAD.minFloor) return false;
  const degrees = seat.full.bars.flat().filter((e) => e.kind === 'degree');
  const distinct = new Set(degrees.map((e) => `${e.index}:${e.transpose}`)).size;
  return degrees.length >= LEAD.minNotes && distinct >= LEAD.minDistinct;
}

/** The place's lead: the first seat in line-up order that carries a melody (-1 when none does). */
export function leadSeatOf(seats: readonly CompiledSeat[]): number {
  return seats.findIndex(isMelody);
}

/** The place's lead seat (-1 when none carries a tune) and its voice for the player's tune (null then). */
export function leadOf(seats: readonly CompiledSeat[]): {
  readonly index: number;
  readonly voice: (LeadVoice & { readonly floor: number }) | null;
} {
  const index = leadSeatOf(seats);
  const part = seats[index]?.part;
  return {
    index,
    voice: part
      ? { instrument: part.instrument, sustain: !!part.sustain, floor: part.floor }
      : null,
  };
}
