/** Whether the Garden's creatures are the modelled ones: `?creatures3d=1` beside `?diorama=1`, where test links work (pure over its inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { dioramaAsked } from '../diorama/dioramaFlag';
import { world3dOn } from '../world3d/world3dArm';
import { CREATURES3D_ON } from './creatures.data';

const PARAM = 'creatures3d';

/** Why they left for good this session ('' while they may play). */
let gone = '';

export function creaturesAsked(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = CREATURES3D_ON,
  world: boolean = world3dOn(),
): boolean {
  if (!on || gone !== '' || !dioramaAsked(search, links, undefined, world)) return false;
  return world || new URLSearchParams(search).get(PARAM) === '1';
}

/** Back to the stickers for the session (too slow, broken). */
export function creaturesGone(why: string): void {
  gone = why;
}
