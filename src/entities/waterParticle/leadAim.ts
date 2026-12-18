/**
 * Leading a moving target (pure, unit-tested): a shot takes a visible half second or more to
 * cross the wall (`flightRules.ts`), so water aimed at where a moving instrument is would land
 * behind it. The aim point is moved by however far the target will have gone when the water
 * arrives. The flight time depends on the distance, which depends on the aim point, so it is
 * settled in a few passes (the target moves slowly, so two are plenty).
 */

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** How many times the aim point and the flight time are made to agree. */
export const LEAD_PASSES = 3;

/**
 * The aim point that meets a target now at `target`, which will be at `leadAt(s)` in `s` seconds,
 * for water leaving `origin` aimed at `aim` (the point the pointer chose, normally the target's own
 * centre or a little off it). `flightFor` gives the seconds a shot takes to cover a distance.
 */
export function leadAimPoint(
  origin: Point,
  aim: Point,
  target: Point,
  leadAt: (seconds: number) => Point | null,
  flightFor: (distPx: number) => number,
): Point {
  let result = aim;
  for (let pass = 0; pass < LEAD_PASSES; pass++) {
    const dist = Math.hypot(result.x - origin.x, result.y - origin.y);
    const ahead = leadAt(flightFor(Math.max(10, dist)));
    if (!ahead) return aim;
    result = { x: aim.x + (ahead.x - target.x), y: aim.y + (ahead.y - target.y) };
  }
  return result;
}
