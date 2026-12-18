/**
 * Reports the first minute to Poki (Breakthrough strategy A6) from the Show's frame: when the
 * session's first press and first coin came, and each minute of live play time. Live time is only
 * counted here, in a show, so it stops on the map and in a pause.
 */

import type Phaser from 'phaser';

import { firstCoined, firstPressed, minuteReached } from '../../systems/funnel';
import { sessionClock } from '../../systems/sessionClock';
import type { ShowState } from './showState';

const MS_PER_SECOND = 1000;
const watched = new WeakSet<Phaser.Scene>();

/** One frame: starts watching for the first press, then reports the first coin and any minute mark. */
export function trackFirstMinute(scene: Phaser.Scene, state: ShowState, deltaMs: number): void {
  if (!watched.has(scene)) {
    watched.add(scene);
    const began = scene.time.now;
    const pressed = (): void => {
      const bucket = sessionClock.press((scene.time.now - began) / MS_PER_SECOND);
      if (bucket) firstPressed(bucket);
    };
    scene.input.once('pointerdown', pressed);
    scene.input.keyboard?.once('keydown', pressed);
    scene.data.set('firstMinuteBegan', began);
  }
  if (state.shownCoins > 0) {
    const began = scene.data.get('firstMinuteBegan') as number;
    const bucket = sessionClock.coin((scene.time.now - began) / MS_PER_SECOND);
    if (bucket) firstCoined(bucket);
  }
  for (const minute of sessionClock.advance(deltaMs, state.live)) minuteReached(minute);
}
