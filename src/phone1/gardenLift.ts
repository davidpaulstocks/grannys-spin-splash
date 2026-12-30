/** The Garden a little brighter and clearer (pure over its inputs, unit-tested; numbers in `GARDEN_LIFT`): more light, thinner fog, a softer edge. Everything is 1 (no change) when phone1 is off or the place is not the Garden. */

import { GARDEN_LIFT } from './phone1.data';
import { phone1On } from './phone1';

const lifted = (place: string, on: boolean): boolean => on && place === 'garden';

/** What the stage's lights and darks are multiplied by (1 = as before). */
export function exposureMul(place: string, on: boolean = phone1On()): number {
  return lifted(place, on) ? GARDEN_LIFT.exposure : 1;
}

/** What the share of haze, mist and the screen's edge shade are multiplied by (1 = as before). */
export function fogMul(place: string, on: boolean = phone1On()): number {
  return lifted(place, on) ? GARDEN_LIFT.fog : 1;
}

/** The aim ring's width share (1 = as before). */
export const ringMul = (on: boolean = phone1On()): number => (on ? GARDEN_LIFT.ringBoost : 1);

/** What a 3D creature's key and fill light are multiplied by, so it reads brighter at a phone's distance (1 = as before). */
export function creatureLiftMul(place: string, on: boolean = phone1On()): number {
  return lifted(place, on) ? 1 + GARDEN_LIFT.creatureLift : 1;
}
