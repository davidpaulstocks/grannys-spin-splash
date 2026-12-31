/** Small sums the Beach's set and its moving things share. */

import { pastView, seenAt, slideReach, type Stage } from '../../diorama/dioramaRules';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B => (s.tall ? v.tall : v.wide);

/** How far across the sea and the shore run at depth `z`, so that no end of them shows as the eye slides. */
export const reach = (s: Stage, z: number): number =>
  s.width / 2 / seenAt(z) + s.d * pastView(z, Math.max(0.16, slideReach() * 1.25, -z * 0.14));

/** A point that shows at `nx` half-widths across, at depth `z`: its real x. */
export const xAt = (s: Stage, nx: number, z: number): number => (nx * s.width) / 2 / seenAt(z);

/** A seen height (a share of the view's) at depth `z` as a real one. */
export const tallAt = (s: Stage, h: number, z: number): number => (h * s.height) / seenAt(z);
