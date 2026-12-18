/** Reads the view and the buy layout to say what the crate's spot search may use (the pure search is in crateRules.ts). */

import { view } from '../../../utils/view';
import { footprintNow } from '../motion/footprint';
import { rigFootprint, type BuyRect } from '../buyBarLayout';
import {
  CRATE_EDGE_MARGIN,
  CRATE_KEEP_PAD,
  CRATE_PILL_ROOM,
  CRATE_TOP_CLEAR,
  CRATE_TOUCH_KEEP_LEFT,
  CRATE_TOUCH_KEEP_RIGHT,
} from './crate.data';
import { wallCircles, type CrateSearch } from './crateRules';
import { wallBuyLayout } from './wallBuyRules';

function grown(r: BuyRect, by: number): BuyRect {
  return { x: r.x - by, y: r.y - by, width: r.width + by * 2, height: r.height + by * 2 };
}

/** What the search may use now: the screen less its edges and the top HUD, the rig, the readout, and (for a finger) the thumbs' corners. */
export function crateSearchFor(
  area: BuyRect,
  seated: number,
  ghostOpen: boolean,
  fingerAim: boolean,
): CrateSearch {
  const bounds: BuyRect = {
    x: view.left + CRATE_EDGE_MARGIN,
    y: view.top + CRATE_TOP_CLEAR,
    width: view.right - view.left - CRATE_EDGE_MARGIN * 2,
    height: view.bottom - view.top - CRATE_TOP_CLEAR - CRATE_EDGE_MARGIN - CRATE_PILL_ROOM,
  };
  const keepOut: BuyRect[] = [
    grown(rigFootprint(), CRATE_KEEP_PAD),
    grown(wallBuyLayout().slots.seat, CRATE_KEEP_PAD),
  ];
  if (fingerAim) {
    const l = CRATE_TOUCH_KEEP_LEFT;
    const r = CRATE_TOUCH_KEEP_RIGHT;
    keepOut.push(
      { x: view.left, y: view.bottom - l.height, width: l.width, height: l.height },
      { x: view.right - r.width, y: view.bottom - r.height, width: r.width, height: r.height },
    );
  }
  return {
    circles: [...wallCircles(area, seated, ghostOpen), ...footprintNow()],
    keepOut,
    bounds,
    anchor: { x: area.x + area.width / 2, y: area.y + area.height / 2 },
  };
}
