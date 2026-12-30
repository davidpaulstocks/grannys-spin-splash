/** The dark leaves and hedge that stand close to the eye at the screen's edges (docs/GARDEN_STAGE3D_2026-12-30.md): a slow eye slide carries them across the picture far faster than anything behind, which is what makes the garden read as deep. */

import type { PropPlace } from '../diorama/props.data';
import { FOREGROUND, stage3dOn } from './stage3d.data';

/** The foreground props for a tall or wide view; none when the staging is off or the device is slow. */
export function foregroundProps(tall: boolean, full: boolean): readonly PropPlace[] {
  if (!stage3dOn() || !full) return [];
  const rows = tall ? FOREGROUND.tall : FOREGROUND.wide;
  return rows.map(([prop, x, z, h, flip]) => ({
    prop,
    x,
    z,
    h,
    flip,
    lit: FOREGROUND.lit,
    sway: 0.9,
  }));
}
