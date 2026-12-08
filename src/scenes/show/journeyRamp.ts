/**
 * How a place's show is paced by where it stands on the journey. The owner, 2026-12-08, after
 * Poki's first playtest of the show: "We want players to advance through a few worlds to begin
 * enjoying the map and get hooked. Rapid advancement at first and gradually slow to keep them
 * grinding?" So the first shows are short and forgiving (a smaller band, a star that fills fast,
 * instruments that wind down slowly), a show reaches its plain shape a few places in, and from
 * there to the last place it grows longer and more of a scramble. Pure and unit-tested.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';

/** What the journey does to one place's show. */
export interface JourneyRamp {
  /** The star fills this many times as fast as the plain rate. */
  readonly fill: number;
  /** The instruments wind down this many times as fast as the act's plain rate. */
  readonly decay: number;
  /** The most musicians the last act seats (the whole band when the place has fewer). */
  readonly bandCap: number;
}

/** A show the journey does not touch: the Grand Finale, and any place not on the map. */
export const PLAIN_RAMP: JourneyRamp = { fill: 1, decay: 1, bandCap: Number.POSITIVE_INFINITY };

/** The first shows, one row a place from the Garden on: quick wins while the map is new. */
export const OPENING_RAMPS: readonly JourneyRamp[] = [
  { fill: 1.7, decay: 0.7, bandCap: 8 },
  { fill: 1.5, decay: 0.8, bandCap: 9 },
  { fill: 1.3, decay: 0.9, bandCap: 10 },
  { fill: 1.15, decay: 1, bandCap: Number.POSITIVE_INFINITY },
];
/** By the last place the star fills this slowly and the instruments wind down this fast. */
export const LAST_PLACE_FILL = 0.65;
export const LAST_PLACE_DECAY = 1.5;

/** A straight line from `from` at step 0 to `to` at the last step. */
function along(from: number, to: number, step: number, steps: number): number {
  return steps <= 0 ? to : from + ((to - from) * Math.min(steps, Math.max(0, step))) / steps;
}

/** The ramp of the place at `index` on a journey of `places` places. */
export function rampAt(index: number, places: number): JourneyRamp {
  const opening = OPENING_RAMPS[index];
  if (opening !== undefined) return opening;
  const step = index - OPENING_RAMPS.length + 1;
  const steps = places - OPENING_RAMPS.length;
  return {
    fill: along(PLAIN_RAMP.fill, LAST_PLACE_FILL, step, steps),
    decay: along(PLAIN_RAMP.decay, LAST_PLACE_DECAY, step, steps),
    bandCap: PLAIN_RAMP.bandCap,
  };
}

/** The ramp of a place's show; plain for an id that is not a place on the map (the Grand Finale). */
export function rampFor(worldId: string): JourneyRamp {
  const index = MAP_PLACES.findIndex((place) => place.id === worldId);
  return index < 0 ? PLAIN_RAMP : rampAt(index, MAP_PLACES.length);
}
