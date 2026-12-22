/** Where the HUD's banner word stands while it shows (null when none), so floating words keep out of it. */

import type { Rect } from './wordRules';

let _band: Rect | null = null;

/** Set by the HUD when the banner shows or hides. */
export function setBannerBand(r: Rect | null): void {
  _band = r;
}

export function bannerBand(): Rect | null {
  return _band;
}
