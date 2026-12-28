/** How a painted rain cloud and its streaks move: pure, unit-tested (`tests/unit/standins.test.ts`). */

import { CLOUD_LOOK, RAIN_LOOK } from './standins.data';

export interface CloudPose {
  readonly dy: number;
  readonly sx: number;
  readonly sy: number;
  readonly rot: number;
  readonly size: number;
}

/** The cloud `age` s after it parked: it puffs up past its size and settles, then bobs, breathes and rocks. `phase` sets one apart from another. */
export function cloudPose(age: number, phase: number): CloudPose {
  const L = CLOUD_LOOK;
  const turn = Math.PI * 2;
  const breath = L.breath * Math.sin(age * L.breathHz * turn + phase);
  const t = Math.min(1, Math.max(0, age / L.popS)) - 1;
  // Back.Out: past the end and back.
  const pop = 1 + 2.7 * t ** 3 + 1.7 * t ** 2;
  return {
    dy: L.bobPx * Math.sin(age * L.bobHz * turn + phase),
    sx: 1 + breath,
    sy: 1 - breath,
    rot: L.rockRad * Math.sin(age * L.bobHz * 0.7 * turn + phase * 2),
    size: L.popFrom + (1 - L.popFrom) * pop,
  };
}

/** How far the back cloud trails, px, one step on: it eases toward where the drift (`vx` px/s) leaves it. */
export function trailStep(lag: number, vx: number, dt: number): number {
  const L = CLOUD_LOOK;
  const want = Math.max(-L.lagMaxPx, Math.min(L.lagMaxPx, -vx * L.lagS));
  return lag + (want - lag) * Math.min(1, dt * 5);
}

/** A lane of rain: where across the column (-0.5 to 0.5), where in its fall it began (0 to 1), its pace and faintness. */
export interface Lane {
  readonly at: number;
  readonly start: number;
  readonly pace: number;
  readonly faint: number;
  readonly size: number;
}

/** Lane `i` of `n`: spread evenly across, everything else scattered so no two fall together. */
export function laneOf(i: number, n: number): Lane {
  const scatter = (k: number): number => ((((i + 1) * k) % 1) + 1) % 1;
  const { slow, fast } = RAIN_LOOK;
  return {
    at: (i + 0.5) / n - 0.5 + (scatter(0.618) - 0.5) / n,
    start: scatter(0.7549),
    pace: slow + (fast - slow) * scatter(0.5698),
    faint: 0.7 + 0.3 * scatter(0.4142),
    size: 0.7 + 0.3 * scatter(0.7321),
  };
}

/** How seen a streak is `down` px below the cloud with the rain reaching `reach` px: in softly, out softly, never past the front of the rain. */
export function streakAlpha(down: number, reach: number): number {
  const { fadeInPx, fadeOutPx } = RAIN_LOOK;
  return Math.max(0, Math.min(1, down / fadeInPx, (reach - down) / fadeOutPx));
}
