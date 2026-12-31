/**
 * The killing blow ends the player's turn (no Phaser): Poki hears one `gameplayStop` at once, and no
 * throw counts as play again until the next world (or, after the last one, the next round) is up, where
 * the player's first throw is the one `gameplayStart`. A page left in between is left `between` worlds.
 */

import * as poki from '../../../poki';
import { setCurrentPhase } from '../../../systems/phaseWatch';
import { rewardFlash } from './access/flashGuard';
import { bigWinPlayed, clearWin } from './rewardSeam';
import { rewardOn } from './rewardSwitch';

let ended: { readonly state: { readonly round: number }; readonly round: number } | null = null;

/** T = 0: the villain has taken his last hit. Nothing with the kill switch off. */
export function killingBlow(state: { readonly round: number }): void {
  if (!rewardOn()) return;
  ended = { state, round: state.round };
  rewardFlash.reset();
  setCurrentPhase('between');
  poki.gameplayStop();
}

/** Whether a win is being shown: a throw is not play. (A won round played again here has a higher count.) */
export function winHeld(): boolean {
  return ended !== null && ended.state.round === ended.round;
}

/** The Big Win and all that follows it is on the screen: no aim, crosshair or count of hits is drawn over it. */
export const winShown = (): boolean => winHeld() && bigWinPlayed();

/** A world is starting: the win before it is over and the player's next throw is play. */
export function worldOpens(): void {
  ended = null;
  clearWin();
}
