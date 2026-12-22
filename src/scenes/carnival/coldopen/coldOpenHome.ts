/** Where the corner cage waits, for the cold open's carried cage to travel to. */

import { view } from '../../../utils/view';
import type { Bounds } from '../behaviours';
import { homeSpot, type CageSpot } from '../cageLayout';

export function cornerCageSpot(bounds: Bounds): CageSpot {
  return homeSpot({
    left: view.left,
    centreX: view.centreX,
    top: bounds.top,
    bottom: bounds.bottom,
    portrait: view.portrait,
  });
}
