/** Where the ground look puts things (pure, unit-tested): the lane kept clear for the cues, and a dice-driven scatter that never lands in it. */

import { LANE } from './ground.data';

/** Half width (share of the view's half width) of the lane kept clear at depth share `z`: whole near the play plane, narrowing to nothing at the fence. */
export function laneHalf(z: number): number {
  if (z >= LANE.nearZ) return LANE.half;
  if (z <= LANE.farZ) return 0;
  return (LANE.half * (z - LANE.farZ)) / (LANE.nearZ - LANE.farZ);
}

/** Whether a spot at sideways share `x` and depth `z` is outside the lane. */
export const clearOfLane = (x: number, z: number): boolean => Math.abs(x) >= laneHalf(z);

export interface Spot {
  readonly x: number;
  readonly z: number;
}

/** `n` spots in a window, none in the lane; sparser tries give fewer rather than loop for ever. */
export function scatter(
  r: () => number,
  n: number,
  x: readonly [number, number],
  z: readonly [number, number],
  bias = 1,
): Spot[] {
  const out: Spot[] = [];
  for (let tries = 0; out.length < n && tries < n * 8; tries++) {
    const px = x[0] + (x[1] - x[0]) * r();
    const pz = z[0] + (z[1] - z[0]) * r() ** bias;
    if (clearOfLane(px, pz)) out.push({ x: px, z: pz });
  }
  return out;
}

/** `n` spots in drifts: about `per` to a drift round a centre, none in the lane, so the lawn has bare places and thick ones. */
export function drifts(
  r: () => number,
  n: number,
  per: number,
  spread: number,
  x: readonly [number, number],
  z: readonly [number, number],
): Spot[] {
  const out: Spot[] = [];
  const centres = scatter(r, Math.ceil(n / per), x, z);
  for (const c of centres)
    for (let i = 0; i < per && out.length < n; i++) {
      const px = c.x + (r() - 0.5) * spread * 2;
      const pz = c.z + (r() - 0.5) * spread;
      if (clearOfLane(px, pz) && pz < z[1] && pz > z[0]) out.push({ x: px, z: pz });
    }
  return out;
}

/** A tree or a hedge is lit from the upper left: how lit a clump is by where it sits in its crown (-1 to 1 across and up from the middle). */
export function crownLight(dx: number, dy: number): number {
  const len = Math.hypot(dx, dy) || 1;
  return Math.max(-1, Math.min(1, (-dx * 0.6 + dy * 0.8) / len));
}
