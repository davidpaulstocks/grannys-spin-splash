/** The one gate in front of the FREE <NAME>! banner (`purpose/freeBanner.ts`): words only once, at the very start. */

import { saveManager } from '../../../systems/SaveManager';
import { placeIndexOf } from '../rails/railIcons';
import { isFirstLaunch } from '../resume';
import { goalbarActive } from './goalbarActive';
import { freeBannerAllowed } from './goalbarRules';

let shown = false;

/** True when the banner may go up now (and counts it as shown). With the bar off, as it always was. */
export function takeFreeBanner(placeId: string): boolean {
  if (!goalbarActive()) return true;
  const ok = freeBannerAllowed({
    firstEver: isFirstLaunch(saveManager.load()),
    placeIndex: placeIndexOf(placeId),
    alreadyShown: shown,
  });
  if (ok) shown = true;
  return ok;
}
