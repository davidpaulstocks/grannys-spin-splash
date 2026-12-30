/** Whether the 3D overlay plays. This is the only file of `src/r3d/` the game imports outright: everything else, three.js included, comes by dynamic `import()`. */

import { TEST_LINKS_ENABLED, pageSearch } from '../systems/testSave';
import { world3dOn } from './world3d/world3dArm';

/** The kill switch for players: false until gate G1 (docs/ROADMAP_3D_2026-12-28.md). */
export const R3D_ON = false;

const PARAM = 'r3d';
const ON = '1';

/** `?r3d=1` where test links work, else the constant. Pure over its inputs so it is unit-tested. */
export function r3dWanted(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = R3D_ON,
  world: boolean = world3dOn(),
): boolean {
  return on || world || (links && new URLSearchParams(search).get(PARAM) === ON);
}

/** Whether any 3D can be asked for in this build: the player constant, a test link, or the dealt arm. */
export const r3dAvailable = (): boolean => R3D_ON || TEST_LINKS_ENABLED || world3dOn();
