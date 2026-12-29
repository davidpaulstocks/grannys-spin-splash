/** Shouts the goal's banner with the caged friend's face beside it (words in `freeBannerText.ts`). */

import { takeFreeBanner } from '../goalbar/bannerGate';
import { leaderKey } from '../carnivalLoad';
import { setBannerFace } from '../words/BannerFace';
import { shoutBanner } from '../words/bannerShout';
import { freeBannerText } from './freeBannerText';
import { BANNER } from './purpose.data';

/** Shouts the goal's banner with the face of the friend caged at `placeId` (by name when `named`). */
export function shoutFree(placeId: string, named: boolean): void {
  if (!takeFreeBanner(placeId)) return;
  const text = freeBannerText(placeId, named);
  setBannerFace(text, leaderKey(placeId));
  shoutBanner(text, BANNER.colour, BANNER.ms);
}
