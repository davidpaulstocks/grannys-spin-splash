/**
 * Flight by time as pure rules (no Phaser, unit-tested in `tests/unit/payFlight.test.ts`): how fast a
 * bolt of each payload flies to a landing so far away, how long it takes (the lead for a moving
 * creature uses the same answer, so a slow shot still lands on what was aimed at) and the lob it is
 * drawn with. Read only with the `pay` arm on.
 */

import { BOLT_SPEED } from '../../carnival.data';
import type { FlightTraits } from '../../projlook/look.types';
import type { LauncherId } from '../launcher.types';
import { boomerangApexSeconds } from '../payloads/boomerang';
import { ROLLER } from '../payloads/payload.data';
import { GEYSER } from '../payloads/payload2.data';
import { PINBALL } from '../payloads/payload4.data';
import { FLIGHT_BY_PAYLOAD, FLIGHT_SPEED, type FlightRow } from './flight.data';

/** A payload's flight row (an id not in the table flies as the plain bomb). */
export function flightOf(id: LauncherId): FlightRow {
  return FLIGHT_BY_PAYLOAD[id] ?? FLIGHT_BY_PAYLOAD.bomb;
}

/** The speed, px/s, that covers `dist` px in the payload's flight time: floored (its own floor, if any) and capped (a pinball's own). */
export function boltSpeedPx(id: LauncherId, dist: number): number {
  // A pinball flies at its own speed, however far it was aimed.
  if (id === 'pinball') return PINBALL.speedPxS;
  const row = flightOf(id);
  const natural = Math.max(0, dist) / (row.ms / 1000);
  const floor = row.floorPxS ?? FLIGHT_SPEED.floorPxS;
  return Math.min(FLIGHT_SPEED.capPxS, Math.max(floor, natural));
}

/** The same as a multiple of `BOLT_SPEED` (what `Bolt.speed` holds). */
export function speedMulFor(id: LauncherId, dist: number): number {
  return boltSpeedPx(id, dist) / BOLT_SPEED;
}

/** Where a roller first touches down on a throw of `dist` px. */
export function rollerTouchdown(dist: number): number {
  return Math.max(0, dist) * ROLLER.touchShare;
}

/**
 * Seconds a shot of payload `id` takes to reach a landing `dist` px away: its distance at its speed;
 * a roller's throw to the first third and then its roll at `ROLLER.speedPxS` to the landing; a
 * boomerang's half loop, however far (its loop is flown in a fixed time); a pinball's way at its own
 * speed.
 */
export function flightSecondsFor(id: LauncherId, dist: number): number {
  const d = Math.max(0, dist);
  if (id === 'boomerang') return boomerangApexSeconds();
  if (id === 'pinball') return d / PINBALL.speedPxS;
  if (id === 'roller') {
    const air = rollerTouchdown(d);
    return air / boltSpeedPx('roller', air) + (d - air) / ROLLER.speedPxS;
  }
  return d / boltSpeedPx(id, d);
}

/** The bolt's aimed distance from its `left` at launch: an exact shot's whole way, else less the overshoot. */
export function aimedDistance(left: number, exact: boolean, overshoot: number): number {
  return Math.max(1, exact ? left : left - overshoot);
}

/**
 * The flight-time rule the aim's lead should use for the launcher in hand: its payload's own with the
 * `pay` arm on (`pay` on the spec), else none (the lead keeps today's speed rule). A geyser is led for
 * the moment its column rises, its eruption's delay after it lands.
 */
export function leadSecondsOf(
  spec: { readonly id: LauncherId; readonly pay?: boolean } | undefined,
): ((dist: number) => number) | undefined {
  if (!spec?.pay) return undefined;
  const id = spec.id;
  const extra = id === 'geyser' ? GEYSER.delayMs / 1000 : 0;
  return (dist: number) => flightSecondsFor(id, dist) + extra;
}

/** The lob a bomb of payload `id` is drawn with: its shape's traits with the payload's own arc. */
export function payTraits(base: FlightTraits, id: LauncherId): FlightTraits {
  const row = flightOf(id);
  return { ...base, arcShare: row.arc, arcMaxPx: row.arcMaxPx };
}
