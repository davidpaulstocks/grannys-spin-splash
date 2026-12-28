/** Whether the 3D overlay plays. This is the only file of `src/r3d/` the game imports outright: everything else, three.js included, comes by dynamic `import()`. */

import { TEST_LINKS_ENABLED, pageSearch } from '../systems/testSave';

/** The kill switch for players: false until gate G1 (docs/ROADMAP_3D_2026-12-28.md). */
export const R3D_ON = false;

const PARAM = 'r3d';
const ON = '1';

/** `?r3d=1` where test links work, else the constant. Pure over its inputs so it is unit-tested. */
export function r3dWanted(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = R3D_ON,
): boolean {
  return on || (links && new URLSearchParams(search).get(PARAM) === ON);
}
