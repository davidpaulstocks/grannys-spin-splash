/**
 * A guest star's solo (pure, unit-tested): Granny's theme re-barred for the band's metre and
 * turned into scale notes in the band's own key and mode, so it can never leave the key.
 * `guestSoloPlayer.ts` plays what this works out.
 */

import { GRANNY_THEME, GRANNY_THEME_COMPOUND } from '../scores/theme';
import type { Bars } from './score.types';
import { pitchClass, scaleDegree, type Mode } from './theory';

/** One note of the solo: where it starts and how long it lasts (in steps), and which scale degree. */
export interface SoloNote {
  readonly step: number;
  readonly steps: number;
  /** Scale degree 1 to 7. */
  readonly degree: number;
  /** Octaves up (positive) or down (negative) from the degree's own octave. */
  readonly octave: number;
}

/** Steps in a bar of the compound (twelve-step) metres. */
const COMPOUND_STEPS_PER_BAR = 12;
const SEMITONES_PER_OCTAVE = 12;

/** The theme as the band's bar shape wants it: the re-barred one in twelve-step metres. */
export function themeFor(stepsPerBar: number): Bars {
  return stepsPerBar === COMPOUND_STEPS_PER_BAR ? GRANNY_THEME_COMPOUND : GRANNY_THEME;
}

/** One bar's tokens as notes: a degree starts a note, `-` holds it, `.` rests; each token is an equal share of the bar. */
function barNotes(bar: string, barStart: number, stepsPerBar: number): SoloNote[] {
  const tokens = bar.trim().split(/\s+/);
  const each = stepsPerBar / tokens.length;
  const notes: { step: number; steps: number; degree: number; octave: number }[] = [];
  tokens.forEach((token, i) => {
    const step = barStart + Math.round(i * each);
    const end = barStart + Math.round((i + 1) * each);
    const last = notes[notes.length - 1];
    if (token === '-') {
      if (last) last.steps = end - last.step;
      return;
    }
    const match = /^([1-7])('*)(,*)$/.exec(token);
    if (!match) return;
    notes.push({
      step,
      steps: end - step,
      degree: Number(match[1]),
      octave: (match[2]?.length ?? 0) - (match[3]?.length ?? 0),
    });
  });
  return notes;
}

/** Every note of the eight-bar theme, steps counted from the solo's first step. */
export function soloNotes(stepsPerBar: number): readonly SoloNote[] {
  return themeFor(stepsPerBar).flatMap((bar, i) => barNotes(bar, i * stepsPerBar, stepsPerBar));
}

/** How many steps the whole theme takes. */
export function themeSteps(stepsPerBar: number): number {
  return themeFor(stepsPerBar).length * stepsPerBar;
}

/** The MIDI pitch of a note in the key `tonic` / `mode`, the degree counted up from `floor`. */
export function soloMidi(note: SoloNote, tonic: string, mode: Mode, floor: number): number {
  return (
    scaleDegree(pitchClass(tonic), mode, note.degree, floor) + note.octave * SEMITONES_PER_OCTAVE
  );
}

/** The notes that fall in the first `lengthSteps` steps, looping the theme as many times as it takes. */
export function soloRun(stepsPerBar: number, lengthSteps: number): readonly SoloNote[] {
  const theme = soloNotes(stepsPerBar);
  const span = themeSteps(stepsPerBar);
  const out: SoloNote[] = [];
  for (let loop = 0; loop * span < lengthSteps; loop++) {
    for (const note of theme) {
      const step = note.step + loop * span;
      if (step < lengthSteps) out.push({ ...note, step });
    }
  }
  return out;
}
