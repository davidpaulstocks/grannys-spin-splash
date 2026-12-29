/**
 * Keeps the game drawing when a frame throws (2026-12-07).
 *
 * Phaser calls the frame and only then asks the browser for the next one, so a single uncaught
 * error inside a frame means there is never another: the picture freezes for good. Poki's
 * playtests showed exactly that, on phones a few seconds into a Splash Frenzy and on a desktop at
 * the end of a first gig, and the cause could not be reproduced here. So every frame now runs
 * inside a guard: an error ends that frame only, and the next one comes as usual.
 *
 * The first few errors are also reported: to Poki (`measure`, so the dashboard counts them) and to
 * the console, which Poki's playtest recordings keep. (A line of text on screen was shown too,
 * during the playtests of 2026-12-07; it was taken out before the Player Fit Test. Twenty
 * recordings never showed one, and the "freezes" it was hunting turned out to be players leaving:
 * on Poki's mobile site the game stops being drawn about a second before its frame closes.)
 */

import type Phaser from 'phaser';

import * as poki from '../poki';

/** No more than this many errors are reported in one session: a fault that repeats every frame must not flood anything. */
const MAX_REPORTS = 3;
/** How many stack lines the console report keeps. */
const STACK_LINES = 3;

/** Wraps the game's frame so an error in one frame cannot stop the next. Call once, right after the game is made. */
export function guardLoop(game: Phaser.Game): void {
  const loop = game.loop;
  const step = loop.step.bind(loop);
  let reports = 0;
  const safe = (time: number): void => {
    try {
      step(time);
    } catch (error) {
      if (reports++ < MAX_REPORTS) report(error);
    }
  };
  loop.step = safe;
  // If the loop has already started, it holds the old frame function: swap that too.
  if (loop.raf.isRunning) loop.raf.callback = safe;
}

/** The error's message and its first few stack lines, as one string, so a recording's console shows where it threw. */
export function stackSummary(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const lines = (error.stack ?? '')
    .split('\n')
    .slice(1, 1 + STACK_LINES)
    .map((l) => l.trim());
  return [`${error.name}: ${error.message}`, ...lines].join(' | ');
}

function report(error: unknown): void {
  console.error('[loop guard]', stackSummary(error), error);
  // One name for every kind (the name budget); the console line and Poki's Errors page say which.
  poki.measure('error', 'frame', 'Error');
}
