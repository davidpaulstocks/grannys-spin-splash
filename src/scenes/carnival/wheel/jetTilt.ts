/**
 * How the jet leans on its way (pure, unit-tested). Its nose leads along the route, but the picture has
 * Granny's face in it, so it never turns over: on a hop down the map it banks over to its side and slides
 * down nose first, on the same side all the way.
 */

/** The most it leans from upright, radians (its nose is then a little below level). */
export const MAX_TILT = (110 * Math.PI) / 180;

/** The jet's rotation (0 is nose up) for a `heading` in radians (0 is up the screen), on a hop whose whole way goes `dx` across. */
export function jetTilt(heading: number, dx: number): number {
  const side = dx >= 0 ? 1 : -1;
  const turn = Math.PI * 2;
  // The heading measured round its own side, so it does not jump from one side to the other at straight down.
  let h = (((heading * side) % turn) + turn) % turn;
  if (h > turn * 0.75) h -= turn;
  return side * Math.min(MAX_TILT, Math.max(-MAX_TILT, h));
}
