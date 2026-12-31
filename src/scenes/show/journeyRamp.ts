/**
 * How a place's show is paced by where it stands on the journey. The owner, 2026-12-08, after
 * Poki's first playtest of the show: "We want players to advance through a few worlds to begin
 * enjoying the map and get hooked. Rapid advancement at first and gradually slow to keep them
 * grinding?" So the first shows are short and forgiving (a smaller band, a star that fills fast,
 * instruments that wind down slowly), a show reaches its plain shape a few places in, and from
 * there to the last place it grows longer and more of a scramble. Pure and unit-tested.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { stageOf } from '../carnival/wheel/stage';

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

/**
 * Every show is one 30-second run (`showClock`), so how hard a place is comes from how much must
 * be done in 30 seconds: `fill` is how fast the star fills, and the instruments' wind-down is
 * `decay`. Measured with a driven player who keeps two thirds of the band at full speed and holds
 * the blaster the place expects (docs/REWARD_LOOP.md), the first places take about 15, 18 and 23
 * seconds of the thirty, the fourth to eighth 25 to 26, and the last place 27 to 28: from the
 * fourth place on a middling player wins with seconds to spare, and one rung short of the
 * expected blaster (`systems/blasterNeed`) is just too slow, which is the "Almost!".
 */
export const OPENING_RAMPS: readonly JourneyRamp[] = [
  { fill: 2.5, decay: 0.7, bandCap: 8 },
  { fill: 2.2, decay: 0.8, bandCap: 9 },
  { fill: 1.57, decay: 0.9, bandCap: 10 },
  { fill: 1.47, decay: 1, bandCap: Number.POSITIVE_INFINITY },
];
/** By the last place the star fills this slowly and the instruments wind down this fast. */
export const LAST_PLACE_FILL = 1.37;
export const LAST_PLACE_DECAY = 1.5;

/**
 * From the fourth place the star's fill follows these knots (journey position, fill), straight
 * lines between them: about 25 s for the fourth to eighth place (a stride of two rungs), 26.5 to
 * 27 s for the ninth to seventeenth (three) and about 27.7 s from the eighteenth (four), so one
 * rung short of the expected blaster is too slow to win in 30 s and a middling player with the
 * expected one wins with seconds to spare.
 */
export const LATER_FILL_KNOTS: readonly (readonly [number, number])[] = [
  [3, 1.47],
  [7, 1.45],
  [8, 1.42],
  [16, 1.4],
  [17, 1.38],
  [24, LAST_PLACE_FILL],
];

/**
 * From the second place on the star fills this much slower than the table above (the owner,
 * 2026-12-09: "you underestimated how many stars earn each place"), but never below
 * `HARDEST_FILL`: at 1.3 the economy model's middling player still wins in the 30 seconds with the
 * expected blaster, only just, and a rung short is too slow. The Garden stays gentle.
 */
export const HARDER_FILL_FACTOR = 0.8;
export const HARDEST_FILL = 1.3;

/** The fill at journey position `index` along `LATER_FILL_KNOTS`. */
export function laterFill(index: number): number {
  for (let i = 1; i < LATER_FILL_KNOTS.length; i++) {
    const [x0, y0] = LATER_FILL_KNOTS[i - 1] as readonly [number, number];
    const [x1, y1] = LATER_FILL_KNOTS[i] as readonly [number, number];
    if (index <= x1) return along(y0, y1, index - x0, x1 - x0);
  }
  return LAST_PLACE_FILL;
}

/** A straight line from `from` at step 0 to `to` at the last step. */
function along(from: number, to: number, step: number, steps: number): number {
  return steps <= 0 ? to : from + ((to - from) * Math.min(steps, Math.max(0, step))) / steps;
}

/** A plain fill made harder for the second place on. */
function harder(fill: number): number {
  return Math.max(HARDEST_FILL, fill * HARDER_FILL_FACTOR);
}

/** The ramp of the place at `index` on a journey of `places` places. */
export function rampAt(index: number, places: number): JourneyRamp {
  const opening = OPENING_RAMPS[index];
  if (opening !== undefined)
    return index === 0 ? opening : { ...opening, fill: harder(opening.fill) };
  const last = OPENING_RAMPS[OPENING_RAMPS.length - 1] ?? PLAIN_RAMP;
  const step = index - (OPENING_RAMPS.length - 1);
  const steps = places - OPENING_RAMPS.length;
  return {
    fill: harder(laterFill(index)),
    decay: along(last.decay, LAST_PLACE_DECAY, step, steps),
    bandCap: PLAIN_RAMP.bandCap,
  };
}

/** The ramp of a place's show; plain for an id that is not a place on the map (the Grand Finale). */
export function rampFor(worldId: string): JourneyRamp {
  const index = stageOf(worldId);
  return index < 0 ? PLAIN_RAMP : rampAt(index, MAP_PLACES.length);
}
