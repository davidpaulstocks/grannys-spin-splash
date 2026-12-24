/**
 * Which payloads are built, with the `pay` arm off and on (pure). With it on, a launcher whose catalogue
 * payload is a volley, cluster, roller or mega throws it; the payloads still to come (geyser, boomerang,
 * seeker, sticky, wave, vortex, freeze, bola, pinball, rain) keep their fallbacks either way.
 */

import { BUILT_PAYLOADS } from '../catalogRules';
import type { LauncherId } from '../launcher.types';

/** The four payloads the `pay` arm switches on. */
export const PAY_PAYLOADS: readonly LauncherId[] = ['volley', 'cluster', 'roller', 'mega'];

/** Every payload built when the `pay` arm is on: the eight and the four. */
export const PAY_BUILT_PAYLOADS: readonly LauncherId[] = [...BUILT_PAYLOADS, ...PAY_PAYLOADS];

/** The built payloads for the arm: the eight with it off, twelve with it on. */
export function builtFor(pay: boolean): readonly LauncherId[] {
  return pay ? PAY_BUILT_PAYLOADS : BUILT_PAYLOADS;
}
