/**
 * Keeps the game drawing when a frame throws (2026-12-07).
 *
 * Phaser calls the frame and only then asks the browser for the next one, so a single uncaught
 * error inside a frame means there is never another: the picture freezes for good. Poki's
 * playtests showed exactly that, on phones a few seconds into a Splash Frenzy and on a desktop at
 * the end of a first gig, and the cause could not be reproduced here. So every frame now runs
 * inside a guard: an error ends that frame only, and the next one comes as usual.
 *
 * The first few errors are also reported: to Poki (`measure`, so the dashboard counts them) and,
 * for a few seconds, as one small line of text in a corner of the game itself, so that a playtest
 * recording shows what went wrong. The on-screen line is a diagnostic for the playtests and
 * should come out before release.
 */

import type Phaser from 'phaser';

import * as poki from '../poki';

/** No more than this many errors are reported in one session: a fault that repeats every frame must not flood anything. */
const MAX_REPORTS = 3;
/** The on-screen line: how long it stays, its size, and how much of the message it shows. */
const NOTE = { ms: 9000, fontPx: 15, chars: 110, inset: 6, depth: 1e6 } as const;

/** One line naming an error: its message and the first place in the game's own code it passed through. */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return String(error).slice(0, NOTE.chars);
  const where = (error.stack ?? '')
    .split('\n')
    .slice(1)
    .map((line) => line.trim().replace(/^at /, ''))
    .find((line) => line !== '');
  const place = where ? ` @ ${where.replace(/\(?https?:\/\/[^)\s]*\/([^/)\s]+)\)?/, '$1')}` : '';
  return `${error.name}: ${error.message}${place}`.slice(0, NOTE.chars);
}

/** Wraps the game's frame so an error in one frame cannot stop the next. Call once, right after the game is made. */
export function guardLoop(game: Phaser.Game): void {
  const loop = game.loop;
  const step = loop.step.bind(loop);
  let reports = 0;
  const safe = (time: number): void => {
    try {
      step(time);
    } catch (error) {
      if (reports++ < MAX_REPORTS) report(game, error);
    }
  };
  loop.step = safe;
  // If the loop has already started, it holds the old frame function: swap that too.
  if (loop.raf.isRunning) loop.raf.callback = safe;
}

function report(game: Phaser.Game, error: unknown): void {
  const line = describeError(error);
  console.error('[loop guard]', error);
  poki.measure('error', 'frame', line.split(':')[0] ?? 'Error');
  try {
    const scenes = game.scene.getScenes(true);
    const scene = scenes[scenes.length - 1];
    if (!scene) return;
    const camera = scene.cameras.main;
    const note = scene.add
      .text(camera.worldView.x + NOTE.inset, camera.worldView.y + NOTE.inset, line, {
        fontFamily: 'monospace',
        fontSize: `${NOTE.fontPx}px`,
        color: '#1F2138',
        backgroundColor: '#F5F2E8',
      })
      .setDepth(NOTE.depth);
    scene.time.delayedCall(NOTE.ms, () => note.destroy());
  } catch {
    // Reporting must never be the thing that breaks.
  }
}
