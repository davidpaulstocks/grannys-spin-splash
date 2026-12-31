/**
 * What the live duel says of him, for the looks that already exist (no Phaser). Every answer is the old
 * one while no duel is being fought.
 */

import { HEARTS_PER_ROUND } from '../duel.data';
import { activeDuel } from '../duelSeam';
import { WINDOW } from './window.data';

/** How a hit on him shows: `heavy` in the open window, `small` while he is shut, null: no duel, as it always did. */
export type Blow = 'heavy' | 'small' | null;

let last: Blow = null;

/** The duel has judged a hit (told before the hit is shown; the hit that empties a window has already closed it). */
export function blowJudged(open: boolean): void {
  last = open ? 'heavy' : 'small';
}

/** How the hit landing now shows. */
export const blowNow = (): Blow => (activeDuel() ? (last ?? 'small') : null);

/** `was`, or in a duel whether his window is open. */
export function openOr(was: boolean): boolean {
  return activeDuel()?.open ?? was;
}

/** Whether his guard is down: `was`, or in a duel whether his shield is. */
export function guardDownOr(was: boolean): boolean {
  const d = activeDuel();
  return d ? !d.state.shield.up : was;
}

/** Whether the old thin ring on his weak point shows: in a duel the window's own bold one stands in its place (`parts/d2Window.ts`). */
export const thinRing = (on: boolean): boolean => on && !activeDuel();

/** The share of his health the dazed looks go by: in a duel he is dazed while he is open and at no other time. */
export function dazeShare(share: number): number {
  const d = activeDuel();
  if (!d) return share;
  return d.open ? 0 : 1;
}

/** What a hit is shown as: a bullseye is one only when it is a heavy blow. */
export function shownLand<L extends string>(land: L): L | 'body' {
  return land === 'weak' && blowNow() === 'small' ? 'body' : land;
}

/** How far heart `i` of `count` stands from its place in an even row, px: three pairs in a duel. */
export function pairShift(i: number, count: number): number {
  if (!activeDuel()) return 0;
  const pairs = Math.ceil(count / HEARTS_PER_ROUND);
  return (Math.floor(i / HEARTS_PER_ROUND) - (pairs - 1) / 2) * WINDOW.pairGapPx;
}

/** The health stage his pose goes by: in a duel he looks hurt while he is dazed, not for being low. */
export function posedStage(stage: number, hurtFrom: number): number {
  const d = activeDuel();
  if (!d) return stage;
  return d.open ? hurtFrom : 0;
}
