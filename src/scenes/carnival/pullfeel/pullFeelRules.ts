/** The pull feel as pure rules (unit-tested): the switch, the live numbers and the depth line's look. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { PULLFEEL, PULLFEEL_ON, PULLFEEL_PARAM, DEPTH_LINE } from './pullfeel.data';

export function pullFeelOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = PULLFEEL_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(PULLFEEL_PARAM) === '0');
}

/** Whether the live feel applies now: depth firing is live in this scene and the switch is on. */
export const feelLive = (depthLive: boolean): boolean => depthLive && pullFeelOn();

/** The line's alpha and thickness for a pull of `power`. */
export function depthLineLook(power: number): { alpha: number; thick: number } {
  const p = Math.max(0, Math.min(1, power));
  const L = DEPTH_LINE;
  return {
    alpha: L.alphaNear + (L.alphaFar - L.alphaNear) * p,
    thick: L.thickNear + (L.thickFar - L.thickNear) * p,
  };
}

/** The extra snap (px) a creature at height `y` gets when the play line is at `nearY`. */
export const nearSnapExtra = (y: number, nearY: number): number =>
  nearY - y <= PULLFEEL.nearBandPx ? PULLFEEL.nearSnapExtraPx : 0;
