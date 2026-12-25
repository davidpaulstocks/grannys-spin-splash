/** The goal banner's words (pure): "FREE <NAME>!" for the very first show, "FREE YOUR FRIENDS!" otherwise. */

import { BANDLEADERS } from '../../../entities/bandleader/bandleader.data';
import { BANNER } from './purpose.data';

/** The banner's words: the friend at `placeId` by its short name when `named`, else the general goal. */
export function freeBannerText(placeId: string, named: boolean): string {
  const short = BANDLEADERS.find((b) => b.worldId === placeId)?.short;
  return named && short ? `FREE ${short.toUpperCase()}!` : BANNER.text;
}
