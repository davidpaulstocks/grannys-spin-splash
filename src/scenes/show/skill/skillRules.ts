/**
 * The Show's gentle skill (report D2 and section 9, 2026-12-14), by where a place stands on the
 * journey. The Garden has only a taste: a very slight dip, a near/far difference in size and two
 * bobbing instruments in the last act. The full dip, far rows that need real pressure and moving
 * targets come from the Kitchen on, with the helpers to carry weaker players. Pure, unit-tested.
 */

/** How far a free shot droops below where it was aimed, as a share of its distance, in the Garden and later. */
export const DIP_GARDEN = 0.04;
export const DIP_LATER = 0.1;
/**
 * Places 2 to 8 (Poki playtests, 2026-12-19: aiming was punished where newcomers already struggle):
 * a mouse droops this much, a finger not at all.
 */
export const DIP_NEWCOMER_PLACES_MOUSE = 0.06;
export const DIP_NEWCOMER_FROM_PLACE = 1;
export const DIP_NEWCOMER_UNTIL_PLACE = 8;
/** How much smaller the far (top) row is drawn than the near one, in the Garden and later. */
export const DEPTH_GARDEN = 0.12;
export const DEPTH_LATER = 0.25;
/** Moving targets: from this place on (the Toy Shop), a share of the band slides; in the Garden's last act, this many. */
export const MOVING_FROM_PLACE = 3;
export const MOVING_SHARE = 0.25;
export const MOVING_GARDEN_LAST_ACT = 2;
/** How far a moving instrument slides each way, px, and how fast (rad/s). */
export const MOVING_RANGE_GARDEN = 26;
export const MOVING_RANGE_LATER = 55;

export { rowScale } from '../../../entities/world/depth';

/** The dip of a place (`placeIndex` 0 is the Garden): a fraction of the shot's distance. */
export function dipFor(placeIndex: number, fingerPlayer = false): number {
  if (placeIndex <= 0) return DIP_GARDEN;
  if (placeIndex >= DIP_NEWCOMER_FROM_PLACE && placeIndex < DIP_NEWCOMER_UNTIL_PLACE) {
    return fingerPlayer ? 0 : DIP_NEWCOMER_PLACES_MOUSE;
  }
  return DIP_LATER;
}

/** Pressure flattens the stream: the dip at a jet strength of `strength` (1 idle, up to 2.2). */
export function dipAtStrength(dip: number, strength: number): number {
  return dip / Math.max(1, strength);
}

/** How much smaller the far row is than the near one at a place. */
export function depthFor(placeIndex: number): number {
  return placeIndex <= 0 ? DEPTH_GARDEN : DEPTH_LATER;
}

/** How many instruments of an act of `count` slide, and how far. Act index 0 to 2. */
export function movingFor(
  placeIndex: number,
  act: number,
  count: number,
): { readonly n: number; readonly range: number } {
  if (placeIndex <= 0) {
    return act >= 2
      ? { n: MOVING_GARDEN_LAST_ACT, range: MOVING_RANGE_GARDEN }
      : { n: 0, range: 0 };
  }
  if (placeIndex < MOVING_FROM_PLACE || act < 1) return { n: 0, range: 0 };
  return { n: Math.floor(count * MOVING_SHARE), range: MOVING_RANGE_LATER };
}

/** How much of the aim-capture help a place gives: all of it in the Garden, a little less each place, never under half. */
export function assistFor(placeIndex: number): number {
  return Math.max(0.5, 1 - 0.04 * Math.max(0, placeIndex));
}

/** The barrel view is in every place (owner, after trying it in the Garden: "feels a lot better"). */
export function barrelViewFor(_placeIndex: number): boolean {
  return true;
}
