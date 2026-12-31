/** Whether the diorama plays: `?diorama=1` where test links work, in its one place (pure over its inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { keepTier, tierNow } from '../quality/tierNow';
import { world3dOn } from '../world3d/world3dArm';
import { r3dOffAuto } from '../world3d/world3dFunnel';
import { stage3d, type SceneLike } from '../../look3d/look3d';
import { inStagePlaces } from '../worlds/stagePlaces.data';
import { packs } from '../worlds/packState';
import { DIORAMA_ON, DIORAMA_PLACE } from './diorama.data';

const PARAM = 'diorama';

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
  return asked && stage3d.gone === '' && tierNow() !== 'flat' && inStagePlaces(placeId ?? DIORAMA_PLACE);
}

/** Why `placeId` has no stage although the diorama is asked for ('' when it has one). */
export function noStageWhy(placeId: string): string {
  if (!dioramaAsked()) return '3D not asked for';
  if (stage3d.gone) return `3D gone: ${stage3d.gone}`;
  if (tierNow() === 'flat') return 'flat tier';
  if (packs.without === placeId) return 'pack not in';
  return inStagePlaces(placeId) ? '' : 'no stage here';
}

/** The stage failed in this world (a lost context, an error, too slow): it stays away for the session only when it was too slow or keeps failing; else the next world has it again. */
export function dioramaGone(why: string, scene?: SceneLike): void {
  if (scene) stage3d.left(scene, why);
  else stage3d.failed(why);
  // Too slow for the stage: the session's picture is the flat one from here (phone1), so the next page load starts there.
  if (why === 'slow') keepTier('flat');
  if (world3dOn()) r3dOffAuto();
}

/** The game's canvas must let what is under it show: asked once, when the game is made. */
export const clearCanvas = (): { transparent?: boolean } =>
  dioramaAsked() ? { transparent: true } : {};
