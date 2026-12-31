/**
 * Poki's gameplay events in the Carnival. `gameplayStart` goes out on the first real input of a
 * stretch of play (a shot), never on scene load or by a timer; `gameplayStop` at every moment no
 * input is expected: a pause, the tab hidden, the knock-out card, the villain's gloat, and the
 * killing blow (one stop, held to the next world: `reward/winPlay.ts`). `poki.ts` drops a second
 * start with no stop between, so a shot after a shot is silent.
 */

import * as poki from '../../poki';
import { stageShown } from '../../r3d/diorama/dioramaFlag';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';
import { winHeld } from './reward/winPlay';
import { isGloating } from './win/loss/gloatHook';

let automatic = false;

/** Runs a shot the game itself fires (the idle lure): it is not the player's input, so it never tells Poki play began. */
export function automaticShot(fire: () => void): void {
  automatic = true;
  try {
    fire();
  } finally {
    automatic = false;
  }
}

/** True while a card, a taunt or a win holds the game, or the shot is the game's own, so a shot must not count as play. */
export function playHeld(): boolean {
  return automatic || (activeJeopardy()?.ko?.active ?? false) || isGloating() || winHeld();
}

/** A shot was fired: play is live, the player's own shots are counted, and Poki hears it once. */
export function beginPlay(state: { live: boolean; mode: string; ownShots?: number }): void {
  // Behind the curtain of a change of world nothing moves yet: play begins with a throw the player can see.
  if (state.mode !== 'play' || playHeld() || stageShown.covered) return;
  state.live = true;
  if (state.ownShots !== undefined) state.ownShots++;
  poki.gameplayStart();
}

/** The old ending, where the cage's finale follows the fall: play stops there (already stopped at the killing blow when the new win is on). */
export function endPlay(): void {
  poki.gameplayStop();
}
