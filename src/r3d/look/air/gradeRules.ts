/** What the stage's shader and sky are told of the air's colour (pure over the switch, unit-tested): all of it is neutral with the air off. A place with a row of its own (`placeLook.data.ts`) is graded by it; the Garden and the Funfair by `air.data.ts`. */

import { GRADE, SKY_BANDS, airOn } from './air.data';
import { skyTint as bandTint } from './airRules';
import { trackLights } from './lookDrift';
import { LOOKS } from './placeLook.data';
import { gradeOfRow, ownsGrade, skyBandsOfRow, tintAt } from './placeLookRules';
import { v1LookOn } from './lookSwitch';
import { exposureMul } from '../../../phone1/gardenLift';
import { calmGrade } from '../../../scenes/carnival/readable/readableRules';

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

/** The place whose grade was asked for last (the stage asks before it builds its sky). */
let placeNow = '';

/** The place the stage was last graded for ('' before any). */
export const gradePlace = (): string => placeNow;

const own = (): boolean => v1LookOn() && ownsGrade(placeNow);

/** The grade the stage takes up (the plain one with the air off); `place` names the stage it is for. */
export function gradeFor(on: boolean = airOn(), place?: string): StageGrade {
  if (place !== undefined) placeNow = place;
  if (!on) return NO_GRADE;
  const row = own() ? LOOKS[placeNow] : undefined;
  const g = row ? gradeOfRow(row) : GRADE;
  const e = exposureMul(placeNow);
  const light = g.light.map((v) => v * e);
  trackLights(light);
  return calmGrade({ on: [1, g.sat, g.from, g.to], light, dark: g.dark.map((v) => v * e), far: [...g.far] });
}

/** Where the sky's strips break, top (0) to foot (1): one strip with the air off. */
export function skyStops(on: boolean = airOn()): readonly number[] {
  if (!on) return [0, 1];
  const row = own() ? LOOKS[placeNow] : undefined;
  return (row ? skyBandsOfRow(row) : SKY_BANDS).map((b) => b.t);
}

/** The tint of the sky at `t`: white with the air off. */
export function skyTint(t: number, on: boolean = airOn()): readonly number[] {
  if (!on) return [1, 1, 1];
  const row = own() ? LOOKS[placeNow] : undefined;
  return row ? tintAt(skyBandsOfRow(row), t) : bandTint(t);
}
