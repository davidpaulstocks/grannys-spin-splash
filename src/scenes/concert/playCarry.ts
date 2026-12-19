/**
 * Poki's "gameplay" carried across the hand-over between places: the old Concert hands it on
 * instead of stopping it, and the next Concert adopts it, so Poki sees one unbroken stretch of
 * play (never a stop and a start, never two starts in a row). Only an ad or a pause stops it.
 */

import * as poki from '../../poki';

let carried = false;

/** The Concert of `run` is leaving for the next place: its live play is carried on (Poki is told nothing). */
export function carryPlay(run: { live: boolean }): void {
  if (!run.live) return;
  run.live = false;
  carried = true;
}

/** The next Concert takes the carried play over: it is live and Poki is told nothing; true when there was some. */
export function adoptCarried(run: { live: boolean }): boolean {
  if (!carried) return false;
  carried = false;
  run.live = true;
  return true;
}

/** An ad (or the end of the road) comes while play is carried: Poki is told gameplay has stopped. */
export function endCarried(): void {
  if (!carried) return;
  carried = false;
  poki.gameplayStop();
}

/** True while play is carried between two Concerts. */
export function playCarried(): boolean {
  return carried;
}

let skipCard = false;

/** The next Concert is entered by the ride, which already named the place: its name card is skipped once. */
export function skipNextPlaceCard(): void {
  skipCard = true;
}

/** True once after `skipNextPlaceCard`. */
export function takeSkipPlaceCard(): boolean {
  const was = skipCard;
  skipCard = false;
  return was;
}
