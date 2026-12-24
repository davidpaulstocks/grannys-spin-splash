/**
 * Which payloads are built, with the `pay` arm off and on (pure). With it on, a launcher whose catalogue
 * payload is a volley, cluster, roller or mega (phase 1), a seeker, geyser, sticky or boomerang
 * (phase 2), or a rain, pinball, wave, bola, freeze or vortex (phase 3) throws it, and the last
 * launcher throws its own; with it off every one keeps its fallback.
 */

import { BUILT_PAYLOADS } from '../catalogRules';
import type { LauncherId } from '../launcher.types';

/** The fourteen payloads the `pay` arm switches on: phase 1's four, phase 2's four, phase 3's six. */
export const PAY_PAYLOADS: readonly LauncherId[] = [
  'volley',
  'cluster',
  'roller',
  'mega',
  'seeker',
  'geyser',
  'sticky',
  'boomerang',
  'rain',
  'pinball',
  'wave',
  'bola',
  'freeze',
  'vortex',
];

/** Every payload built when the `pay` arm is on: today's eight and the arm's eight. */
export const PAY_BUILT_PAYLOADS: readonly LauncherId[] = [...BUILT_PAYLOADS, ...PAY_PAYLOADS];

/**
 * The last launcher's own payload (round 3): the Macaron Blaster throws a volley whose every macaron
 * bursts into small ones where it lands. Only the ladder's last launcher throws it (`launcher.data.ts`).
 */
export const LAST_LAUNCHER_PAYLOAD: LauncherId = 'macaron';

/** The built payloads for the arm: eight with it off, twenty-two with it on. */
export function builtFor(pay: boolean): readonly LauncherId[] {
  return pay ? PAY_BUILT_PAYLOADS : BUILT_PAYLOADS;
}
