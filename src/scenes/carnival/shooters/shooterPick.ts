/** Which creatures can be angry, and from where one may aim (on screen, above the play line, clear of the edges). */

import { view } from '../../../utils/view';
import type { CarnivalTarget } from '../CarnivalTarget';
import { mayShoot } from '../gang/gangRules';
import { playBottom } from '../playArea';
import { AIM_ZONE } from './shooters.data';

/** Kinds that may be angry: never a treat, a singer, a blocker on an instrument or the boss. */
const ANGRY_KINDS: readonly string[] = ['plain', 'baddie', 'thief', 'giant'];

/** The place the angry ones are picked in (set when the director is made; the gang's shooters only throw there). */
let pickPlace = '';
export const setPickPlace = (place: string): void => {
  pickPlace = place;
};

/** True when `t` may wear the angry marks now: solid, an angry kind, on screen and above the play line. */
export function eligibleAngry(t: CarnivalTarget): boolean {
  if (!t.solid || t.isBoss || t.host || !ANGRY_KINDS.includes(t.def.kind)) return false;
  if (mayShoot(t.def.id, pickPlace) === false) return false;
  return t.x > view.left - 20 && t.x < view.right + 20 && t.y < playBottom() - 40;
}

/** True when `t` stands where a throw would read: inside the side margins and between the top and the play line. */
export function inAimZone(t: CarnivalTarget, top: number): boolean {
  return (
    t.x > view.left + AIM_ZONE.sidePx &&
    t.x < view.right - AIM_ZONE.sidePx &&
    t.y > top + AIM_ZONE.topPx &&
    t.y < playBottom() - AIM_ZONE.abovePlayPx
  );
}
