/** Pure rules of the carriage (unit-tested): how big a bay is, where the bays stand, when a tunnel comes. */

import { seenAt, slideReach, type Stage } from '../../diorama/dioramaRules';
import { COUNTRY, WALL } from './train.data';

export interface Bays {
  /** One bay's real width on the wall. */
  readonly unit: number;
  /** Real x of each window's middle. */
  readonly at: readonly number[];
  readonly z: number;
}

/** One bay's width as seen, px. */
export function bayPx(width: number, height: number, tall: boolean): number {
  const k = tall ? WALL.tall : WALL.wide;
  return Math.min(k.ofWidth * width, k.ofHeight * height);
}

/** The bays from beyond one side of the view to beyond the other; upright, two windows share the middle. */
export function baysOf(s: Stage): Bays {
  const k = seenAt(WALL.z);
  const unit = bayPx(s.width, s.height, s.tall) / k;
  const half = s.width / 2 / k + s.d * slideReach() * -WALL.z * 1.05;
  const shift = s.tall ? 0.5 : 0;
  const n = Math.ceil(half / unit) + 1;
  const at: number[] = [];
  for (let i = -n; i <= n; i++) {
    const x = (i + shift) * unit;
    if (Math.abs(x) < half + unit) at.push(x);
  }
  return { unit, at, z: WALL.z * s.d };
}

const smooth = (k: number): number => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

/** How deep in a tunnel the train is at `t` seconds: 0 in the open, 1 inside. */
export function tunnelAt(t: number): number {
  const T = COUNTRY.tunnel;
  const p = (((t - T.first) % T.every) + T.every) % T.every;
  if (t < T.first - T.ease) return 0;
  const open = T.lasts + T.ease;
  return smooth(p / T.ease) * (1 - smooth((p - T.lasts) / T.ease)) * (p < open ? 1 : 0);
}
