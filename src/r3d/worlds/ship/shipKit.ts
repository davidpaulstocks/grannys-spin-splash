/** Small sums the Pirate Ship's set and its moving things share. */

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { RAIL } from './ship.data';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B => (s.tall ? v.tall : v.wide);

/** A point that shows at `nx` half-widths across, at depth `z`: its real x. */
export const xAt = (s: Stage, nx: number, z: number): number => (nx * s.width) / 2 / seenAt(z);

/** A seen height (a share of the view's) at depth `z` as a real one. */
export const tallAt = (s: Stage, h: number, z: number): number => (h * s.height) / seenAt(z);

export interface Foot {
  readonly x: number;
  /** A share of the eye's distance. */
  readonly z: number;
}

/** The point `at` along the rail (0 beside the eye, the last the bow), as a real x and a depth; `side` -1 is the left. */
export function railAt(s: Stage, at: number, side: number): Foot {
  const line = pick(s, RAIL);
  const i = Math.max(0, Math.min(line.length - 2, Math.floor(at)));
  const k = Math.max(0, Math.min(1, at - i));
  const [x0 = 0, z0 = 0] = line[i] ?? [];
  const [x1 = 0, z1 = 0] = line[i + 1] ?? [];
  const [a, b] = [xAt(s, x0, z0), xAt(s, x1, z1)];
  return { x: (a + (b - a) * k) * side, z: z0 + (z1 - z0) * k };
}

/** Half the deck's real width at depth `z`. */
export function deckHalf(s: Stage, z: number): number {
  const line = pick(s, RAIL);
  const [x0 = 0, z0 = 0] = line[0];
  if (z >= z0) return xAt(s, x0, z0) + (z - z0) * s.width;
  for (let i = 0; i + 1 < line.length; i++) {
    const [, za = 0] = line[i] ?? [];
    const [, zb = 0] = line[i + 1] ?? [];
    if (z <= za && z >= zb) return railAt(s, i + (za - z) / (za - zb), 1).x;
  }
  return 0;
}

/** The real height of the rail. */
export const railH = (s: Stage): number => pick(s, RAIL.h) * s.height;
