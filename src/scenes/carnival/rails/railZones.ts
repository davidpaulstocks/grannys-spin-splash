/** Where the rails keep clear of: the blaster's muzzle, the Gong's corner and the cage. */

import { view } from '../../../utils/view';
import { GONG } from '../gong/gong.data';
import { CAGE_ZONE_PAD, GONG_ZONE_R, MUZZLE_ZONE_R } from './rails.data';
import type { Zone } from './railRules';

/** The zones for this frame (the cage's centre is read from the arc stage when there is one). */
export function railZones(
  arc: { cageCentre(): { x: number; y: number; r: number } } | null,
): Zone[] {
  const zones: Zone[] = [
    { x: view.centreX, y: view.bottom - 40, r: MUZZLE_ZONE_R },
    { x: view.right - GONG.marginX, y: view.top + GONG.marginY, r: GONG_ZONE_R },
  ];
  if (arc) {
    const c = arc.cageCentre();
    zones.push({ x: c.x, y: c.y, r: c.r + CAGE_ZONE_PAD });
  }
  return zones;
}
