/** What the stage's shader and sky are told of the air's colour (pure over the switch, unit-tested): all of it is neutral with the air off. */

import { GRADE, SKY_BANDS, airOn } from './air.data';
import { skyTint as bandTint } from './airRules';

export interface StageGrade {
  /** x on, y saturation kept, z and w the luma the lights begin and end at. */
  readonly on: readonly [number, number, number, number];
  readonly light: readonly number[];
  readonly dark: readonly number[];
  readonly far: readonly number[];
}

export const NO_GRADE: StageGrade = {
  on: [0, 1, 0, 1],
  light: [1, 1, 1],
  dark: [1, 1, 1],
  far: [1, 1, 1],
};

/** The grade the stage takes up (the plain one with the air off). */
export function gradeFor(on: boolean = airOn()): StageGrade {
  return on
    ? {
        on: [1, GRADE.sat, GRADE.from, GRADE.to],
        light: GRADE.light,
        dark: GRADE.dark,
        far: GRADE.far,
      }
    : NO_GRADE;
}

/** Where the sky's strips break, top (0) to foot (1): one strip with the air off. */
export function skyStops(on: boolean = airOn()): readonly number[] {
  return on ? SKY_BANDS.map((b) => b.t) : [0, 1];
}

/** The tint of the sky at `t`: white with the air off. */
export function skyTint(t: number, on: boolean = airOn()): readonly number[] {
  return on ? bandTint(t) : [1, 1, 1];
}
