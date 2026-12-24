/**
 * Poki's gameplay events in the Carnival. `gameplayStart` goes out on the first real input of a
 * stretch of play (a shot), never on scene load or by a timer; `gameplayStop` at every moment no
 * input is expected: a pause, the tab hidden, the knock-out card, the villain's gloat, the
 * creature being freed and the win moment between worlds. `poki.ts` drops a second start with no
 * stop between, so a shot after a shot is silent.
 */

import * as poki from '../../poki';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';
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

/** True while a card or a taunt holds the game, or the shot is the game's own, so a shot must not count as play. */
export function playHeld(): boolean {
  return automatic || (activeJeopardy()?.ko?.active ?? false) || isGloating();
}

/** A shot was fired: play is live, the player's own shots are counted, and Poki hears it once. */
export function beginPlay(state: { live: boolean; mode: string; ownShots?: number }): void {
  if (state.mode !== 'play' || playHeld()) return;
  state.live = true;
  if (state.ownShots !== undefined) state.ownShots++;
  poki.gameplayStart();
}
