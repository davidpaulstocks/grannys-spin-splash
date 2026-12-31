/** Small sums the sea bed's set and its moving things share. */

import { pastView, seenAt, slideReach, type Stage } from '../../diorama/dioramaRules';
import type { Cards, P3 } from './Cards';
import type { SeaProp } from './sea.data';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B => (s.tall ? v.tall : v.wide);

/** How far across the floor runs at depth `z`, so that no end of them shows as the eye slides. */
export const reach = (s: Stage, z: number): number =>
  s.width / 2 / seenAt(z) + s.d * pastView(z, Math.max(0.16, slideReach() * 1.25, -z * 0.14));

/** A point that shows at `nx` half-widths across, at depth `z`: its real x. */
export const xAt = (s: Stage, nx: number, z: number): number => (nx * s.width) / 2 / seenAt(z);

/** A seen height (a share of the view's) at depth `z` as a real one. */
export const tallAt = (s: Stage, h: number, z: number): number => (h * s.height) / seenAt(z);

type Rgb = readonly [number, number, number];
/** What the water does to a colour at depth `z` (0 the play plane, -2.4 as far as one sees): it takes the red out first. */
export function deep(z: number, lit = 1): Rgb {
  const k = Math.max(0, Math.min(1, -z / 2.4)) * 0.62;
  return [(1 - 0.72 * k) * lit, (1 - 0.34 * k) * lit, (1 - 0.06 * k) * lit];
}

/** A strip along a line of points, its picture standing along it (its foot at the first point): `wide` half its width at each point. */
export function ribbon(c: Cards, id: SeaProp, pts: readonly P3[], wide: (k: number) => number, rgb: Rgb, flip = false): void {
  const n = pts.length - 1;
  const side = (i: number): readonly [P3, P3] => {
    const a = pts[Math.max(0, i - 1)] as P3;
    const b = pts[Math.min(n, i + 1)] as P3;
    const p = pts[i] as P3;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const w = wide(i / n);
    const nx = ((b[1] - a[1]) / l) * w;
    const ny = (-(b[0] - a[0]) / l) * w;
    return [[p[0] - nx, p[1] - ny, p[2]], [p[0] + nx, p[1] + ny, p[2]]];
  };
  for (let i = 0; i < n; i++) {
    const [l0, r0] = side(i);
    const [l1, r1] = side(i + 1);
    c.put(id, [l1, r1, r0, l0], { rows: [1 - (i + 1) / n, 1 - i / n], rgb, flip });
  }
}
