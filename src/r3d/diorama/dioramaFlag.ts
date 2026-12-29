/** Whether the diorama plays: `?diorama=1` where test links work, in its one place (pure over its inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { tierNow } from '../quality/tierNow';
import { DIORAMA_ON, DIORAMA_PLACE } from './diorama.data';
import { kitFor, selectKit } from '../worlds/stageKit';

const PARAM = 'diorama';

/** Why it left for good this session ('' while it may play). */
let gone = '';

export function dioramaAsked(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = DIORAMA_ON,
): boolean {
  return on && links && new URLSearchParams(search).get(PARAM) === '1';
}

/** How far the stage has faded in (0: the painted Garden shows), for what must lie on whichever lawn is seen; and whether the picture under it is the stage's own still. */
export const stageShown = { share: 0, still: false };

/** Whether this scene gets the stage. */
export function dioramaWanted(placeId: string | undefined, asked = dioramaAsked()): boolean {
  const id = placeId ?? DIORAMA_PLACE;
  const yes = asked && gone === '' && tierNow() !== 'flat' && !!kitFor(id);
  // A place that gets the stage stands it on its own kit from here on.
  if (yes) selectKit(id);
  return yes;
}

/** Takes it away for the session (too slow, broken, no WebGL 2). */
export function dioramaGone(why: string): void {
  gone = why;
}

/** The game's canvas must let what is under it show: asked once, when the game is made. */
export const clearCanvas = (): { transparent?: boolean } =>
  dioramaAsked() ? { transparent: true } : {};
