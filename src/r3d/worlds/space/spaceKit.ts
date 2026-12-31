/** Small sums the moon base's still set and its moving things share. */

import { pastView, seenAt, slideReach, type Stage } from '../../diorama/dioramaRules';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B => (s.tall ? v.tall : v.wide);

/** How far across the ground runs at depth `z`, so that no end of it shows as the eye slides. */
export const reach = (s: Stage, z: number): number =>
  s.width / 2 / seenAt(z) + s.d * pastView(z, Math.max(0.16, slideReach() * 1.25, -z * 0.14));

/** A point that shows at `nx` half-widths across, at depth `z`: its real x. */
export const xAt = (s: Stage, nx: number, z: number): number => (nx * s.width) / 2 / seenAt(z);

/** A seen height (a share of the view's) at depth `z` as a real one. */
export const tallAt = (s: Stage, h: number, z: number): number => (h * s.height) / seenAt(z);

/** Half the landing strip's real width: the same from end to end, so that it narrows with distance as a road does. */
export const stripHalf = (s: Stage, half: number): number => (half * s.width) / 2;

type Rgb = readonly [number, number, number];
/** There is no air here to turn a far thing pale; it only takes on a little of the night. */
export function far(z: number, lit = 1): Rgb {
  const k = Math.max(0, Math.min(1, -z / 2.5)) * 0.24;
  return [(1 - k) * lit, (1 - k) * lit, (1 - 0.1 * k) * lit];
}
