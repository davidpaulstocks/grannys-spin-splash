/** The one line the boss needs: when he would give up and leave, the gloat (factor `win`) may take the moment instead, and the fight goes on. */

import type { CarnivalBoss } from '../../CarnivalBoss';

let taker: ((boss: CarnivalBoss) => boolean) | null = null;

/** Sets (or, with null, clears) who is asked. */
export function setGloatTaker(fn: ((boss: CarnivalBoss) => boolean) | null): void {
  taker = fn;
}

/** True when the gloat has taken a boss's give-up: he stays, taunts, and the fight carries on. */
export function gloatTakes(boss: CarnivalBoss): boolean {
  return taker?.(boss) ?? false;
}

let gloating = false;

/** Told by the gloat when it starts and ends (Poki is not told of play while it holds the game). */
export function setGloating(on: boolean): void {
  gloating = on;
}

/** True while the villain's gloat holds the game. */
export function isGloating(): boolean {
  return gloating;
}
