/**
 * Moves a written melody up or down the scale: every scale-degree token (`1`-`7`)
 * is shifted by a number of scale steps, so a tune can be harmonised in thirds
 * or sixths, as brass and guitars do, without writing the second voice twice.
 * Rests, holds and every other kind of token are left alone.
 */

import type { Bars } from '../orchestra/score.types';

const DEGREES_PER_OCTAVE = 7;
const DEGREE_TOKEN = /^([1-7])([',]*)([!?]?)$/;

/** Shifts one `+`-joined token's degrees by `steps` scale steps (negative is down). */
function shiftToken(token: string, steps: number): string {
  return token
    .split('+')
    .map((voice) => {
      const match = DEGREE_TOKEN.exec(voice);
      if (!match) return voice;
      const [, degree = '1', marks = '', dynamic = ''] = match;
      const octaves = [...marks].reduce((sum, mark) => sum + (mark === "'" ? 1 : -1), 0);
      const absolute = Number(degree) - 1 + octaves * DEGREES_PER_OCTAVE + steps;
      const octave = Math.floor(absolute / DEGREES_PER_OCTAVE);
      const newDegree = absolute - octave * DEGREES_PER_OCTAVE + 1;
      const newMarks = octave >= 0 ? "'".repeat(octave) : ','.repeat(-octave);
      return `${newDegree}${newMarks}${dynamic}`;
    })
    .join('+');
}

/** The same bars with every scale degree moved `steps` scale steps: -2 is a third below, +2 a third above. */
export function shiftDegrees(bars: Bars, steps: number): Bars {
  return bars.map((bar) =>
    bar
      .trim()
      .split(/\s+/)
      .map((token) => shiftToken(token, steps))
      .join(' '),
  );
}
