/**
 * Which payloads are built, with the `pay` arm off and on (pure). With it on, a launcher whose catalogue
 * payload is a volley, cluster, roller or mega (phase 1) or a seeker, geyser, sticky or boomerang
 * (phase 2) throws it; the payloads still to come (wave, vortex, freeze, bola, pinball, rain) keep their
 * fallbacks either way.
 */

import { BUILT_PAYLOADS } from '../catalogRules';
import type { LauncherId } from '../launcher.types';

/** The eight payloads the `pay` arm switches on: phase 1's four, then phase 2's. */
export const PAY_PAYLOADS: readonly LauncherId[] = [
  'volley',
  'cluster',
  'roller',
  'mega',
  'seeker',
  'geyser',
  'sticky',
  'boomerang',
];

/** Every payload built when the `pay` arm is on: today's eight and the arm's eight. */
export const PAY_BUILT_PAYLOADS: readonly LauncherId[] = [...BUILT_PAYLOADS, ...PAY_PAYLOADS];

/**
 * The last launcher's own payload (round 3): the Macaron Blaster throws a volley whose every macaron
 * bursts into small ones where it lands. Only the ladder's last launcher throws it (`launcher.data.ts`).
 */
export const LAST_LAUNCHER_PAYLOAD: LauncherId = 'macaron';

/** The built payloads for the arm: eight with it off, sixteen with it on. */
export function builtFor(pay: boolean): readonly LauncherId[] {
  return pay ? PAY_BUILT_PAYLOADS : BUILT_PAYLOADS;
}
