/** The keep-clear zones fixtures and the thief's perch avoid: the rails' muzzle and Gong, and the cage at rest (not as large as it grows when it steps forward). */

import { view } from '../../../utils/view';
import { homeSpot } from '../cageLayout';
import type { Box } from '../hidden/hiddenRules';
import { FUSE_BOTTOM_PX, FUSE_MARGIN_PX, FUSE_SIZE_PX } from '../fuse/fuses.data';
import { PROP_PORTRAIT_INSET_PX, PROP_PORTRAIT_RISE_PX, PROP_SLOT_PX } from '../fuse/sheet.data';
import type { Rect } from './fixtureRules';
import type { Zone } from '../rails/railRules';
import { railZones } from '../rails/railZones';

/** The cage's radius is 0.55 of its height. */
const CAGE_RADIUS_SHARE = 0.55;
/** The five-lock meter down the right post: its half width, half height and how far below the field's top it starts, px. */
const METER_HALF_W = 50;
const METER_HALF_H = 150;
const METER_TOP_PX = 90;

/** Upright, the blaster's rear view stands tall below the field's floor line: a keep-clear circle over its top, px. */
const PORTRAIT_RIG_ZONE = { below: 40, r: 200 } as const;

export function restingZones(box: Box): Zone[] {
  const home = homeSpot({
    left: view.left,
    centreX: view.centreX,
    top: box.top,
    bottom: box.bottom,
    portrait: view.portrait,
  });
  const rig: Zone[] = view.portrait
    ? [{ x: view.centreX, y: box.bottom + PORTRAIT_RIG_ZONE.below, r: PORTRAIT_RIG_ZONE.r }]
    : [];
  return [
    ...railZones(null),
    ...rig,
    {
      x: home.x,
      y: home.y,
      r: home.h * CAGE_RADIUS_SHARE * 1.1,
    },
  ];
}

/**
 * Things already standing on the stage that fixtures keep off (the fuses and their egg and sheet
 * along the bottom, and the five-lock meter down the right post), as footprints.
 */
export function stageRects(box: Box): Rect[] {
  const portrait = view.portrait;
  const y = view.bottom - FUSE_BOTTOM_PX + 5 - (portrait ? PROP_PORTRAIT_RISE_PX : 0);
  const fuseY = view.bottom - FUSE_BOTTOM_PX + 5;
  const sheetX = view.right - (portrait ? PROP_PORTRAIT_INSET_PX : PROP_SLOT_PX.sheetFromRight);
  const eggX = view.left + (portrait ? PROP_PORTRAIT_INSET_PX : PROP_SLOT_PX.eggFromLeft);
  const half = FUSE_SIZE_PX / 2;
  return [
    { x: view.left + FUSE_MARGIN_PX, y: fuseY, hw: half, hh: half },
    { x: view.right - FUSE_MARGIN_PX, y: fuseY, hw: half, hh: half },
    { x: eggX, y, hw: 62, hh: 62 },
    { x: sheetX, y, hw: 72, hh: 72 },
    {
      x: box.right - METER_HALF_W,
      y: box.top + METER_TOP_PX + METER_HALF_H,
      hw: METER_HALF_W,
      hh: METER_HALF_H,
    },
  ];
}
