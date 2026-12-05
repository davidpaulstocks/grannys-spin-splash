/** Which gun pictures a launch loads (no Phaser, unit-tested); gunArtLoader.ts does the loading. */

import { GUN_DEFS } from './gun.data';

/** How many guns beyond the ones owned are loaded at start-up: the ones the reward cards name next. */
export const GUNS_AHEAD_AT_START = 3;

/** The guns whose pictures a launch loads: every gun owned, and the next few on the ladder not owned yet. */
export function startupGunIds(owned: readonly string[]): string[] {
  const ahead = GUN_DEFS.filter((gun) => !owned.includes(gun.id))
    .slice(0, GUNS_AHEAD_AT_START)
    .map((gun) => gun.id);
  return [...GUN_DEFS.filter((gun) => owned.includes(gun.id)).map((gun) => gun.id), ...ahead];
}
