/** Small sums the Speedboat's still stage and its moving things share. */

import { pastView, seenAt, slideReach, type Stage } from '../../diorama/dioramaRules';
import { hullShare } from './boatRules';
import { BOAT } from './speedboat.data';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B => (s.tall ? v.tall : v.wide);

/** How far across the sea runs at depth `z`, so that no end of it shows as the eye slides. */
export const reach = (s: Stage, z: number): number => {
  const back = Math.min(0, z);
  return s.width / 2 / seenAt(back) + s.d * pastView(back, Math.max(0.16, slideReach() * 1.25, -back * 0.14));
};

/** A point that shows at `nx` half-widths across, at depth `z`: its real x. */
export const xAt = (s: Stage, nx: number, z: number): number => (nx * s.width) / 2 / seenAt(z);

/** A seen height (a share of the view's) at depth `z` as a real one. */
export const tallAt = (s: Stage, h: number, z: number): number => (h * s.height) / seenAt(z);

/** The boat's real half width at depth `z`. */
export const hullAt = (s: Stage, z: number): number => (pick(s, BOAT.half) * s.width * hullShare(z)) / 2;
