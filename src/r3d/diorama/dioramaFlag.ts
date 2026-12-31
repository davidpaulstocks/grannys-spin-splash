/** Whether the diorama plays: `?diorama=1` where test links work, in its one place (pure over its inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { keepTier, tierNow } from '../quality/tierNow';
import { world3dOn } from '../world3d/world3dArm';
import { r3dOffAuto } from '../world3d/world3dFunnel';
import { inStagePlaces } from '../worlds/stagePlaces.data';
import { DIORAMA_ON, DIORAMA_PLACE } from './diorama.data';

const PARAM = 'diorama';

/** Why it left for good this session ('' while it may play). */
let gone = '';

export function dioramaAsked(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = DIORAMA_ON,
  world: boolean = world3dOn(),
): boolean {
  return on && (world || (links && new URLSearchParams(search).get(PARAM) === '1'));
}

/** How far the stage has faded in (0: the painted Garden shows), for what must lie on whichever lawn is seen; and whether the picture under it is the stage's own still. */
export const stageShown = {
  share: 0,
  still: false,
  /** A curtain is shut over the change of world (`r3d/worlds/curtain/stageCurtain.ts`): the stage need not fade in, and all its bodies are stood up at once. */
  covered: false,
  /** The place's first bodies are standing (true where it has none). */
  bodies: true,
};

/** Whether this scene gets the stage. */
export function dioramaWanted(placeId: string | undefined, asked = dioramaAsked()): boolean {
  return asked && gone === '' && tierNow() !== 'flat' && inStagePlaces(placeId ?? DIORAMA_PLACE);
}

/** Takes it away for the session (too slow, broken, no WebGL 2). */
export function dioramaGone(why: string): void {
  gone = why;
  // Too slow for the stage: the session's picture is the flat one from here (phone1), so the next page load starts there.
  if (why === 'slow') keepTier('flat');
  if (world3dOn()) r3dOffAuto();
}

/** The game's canvas must let what is under it show: asked once, when the game is made. */
export const clearCanvas = (): { transparent?: boolean } =>
  dioramaAsked() ? { transparent: true } : {};
