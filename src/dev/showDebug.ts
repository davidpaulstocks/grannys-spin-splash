/**
 * Dev-only handle on the Show, from the browser console (`window.__showDebug`), so a show can be
 * driven and inspected without a person at the controls. Loaded only when `import.meta.env.DEV`.
 *
 *   __showDebug.start()          // GO at once, no count-in
 *   __showDebug.state()          // phase, act, act progress, wetness, mean charge, each musician's gesture, combo, visitors, coins
 *   __showDebug.blast(2)         // a tap blast on the musician at seat 2
 *   __showDebug.sweep(2)         // the aim crossing the musician at seat 2
 *   __showDebug.dryling('boss')  // Sir Blowdry arrives at once ('small' for act two's); __showDebug.soak() soaks them away
 *   __showDebug.setTime(4)       // seconds left on the act clock
 *   __showDebug.fill()           // every musician on stage to full speed (completes the act)
 *   __showDebug.step(3000)       // advances the game 3 s by hand, drawing every frame
 *   __showDebug.cost(240)        // ms per frame over 240 frames with the colour layer on and off
 */

import type Phaser from 'phaser';

import type { ShowScene } from '../scenes/ShowScene';
import type { ShowKit } from '../scenes/show/showKit';
import type { ShowDebugState } from '../scenes/show/showState';

const FRAME_MS = 1000 / 60;
const SCENE_KEY = 'ShowScene';

/** What the console gets. */
export interface ShowDebug {
  /** The running show, or null when none is. */
  scene(): ShowScene | null;
  state(): ShowDebugState | null;
  start(): void;
  fill(): void;
  /** Sets the seconds left on the act clock. */
  setTime(seconds: number): void;
  /** The blaster's share of the star's fill: 1 is the place's expected blaster, 0.55 the weakest. */
  setBlasterScale(scale: number): void;
  /** A tap blast lands on the musician at this seat, as a press on it would. */
  blast(seat: number): void;
  /** The aim crosses the musician at this seat, as a sweep over it would. */
  sweep(seat: number): void;
  /** A Dry-ling arrives at once: `small` (act two's) or `boss` (Sir Blowdry). */
  dryling(which: 'small' | 'boss'): void;
  /** The Dry-lings on stage are soaked away at once. */
  soak(): void;
  step(ms: number): void;
  /** Mean milliseconds a frame takes (update and draw) with the colour layer on, then off. */
  cost(frames: number): { readonly bloomOn: number; readonly bloomOff: number } | null;
}

/** Builds the console helper over the running game. */
export function installShowDebug(game: Phaser.Game): ShowDebug {
  let clock = 0;
  let stopped = false;
  const scene = (): ShowScene | null =>
    game.scene.isActive(SCENE_KEY) ? (game.scene.getScene(SCENE_KEY) as ShowScene) : null;
  const step = (ms: number): void => {
    if (!stopped) {
      // Phaser's own loop is put to sleep and stepped by hand, so a throttled tab cannot skew a reading.
      game.loop.sleep();
      clock = game.loop.time + 100;
      stopped = true;
    }
    for (let elapsed = 0; elapsed < ms; elapsed += FRAME_MS) {
      clock += FRAME_MS;
      game.loop.step(clock);
    }
  };
  const timed = (frames: number): number => {
    const began = performance.now();
    step(frames * FRAME_MS);
    return (performance.now() - began) / Math.max(1, frames);
  };
  return {
    scene,
    state: () => scene()?.debugState() ?? null,
    start: () => scene()?.debugHooks().start(),
    fill: () => scene()?.debugHooks().fill(),
    setTime: (seconds) => scene()?.debugHooks().setTime(seconds),
    setBlasterScale: (scale) => scene()?.debugHooks().setBlasterScale(scale),
    blast: (seat) => scene()?.debugHooks().blast(seat),
    sweep: (seat) => scene()?.debugHooks().sweep(seat),
    dryling: (which) => scene()?.debugHooks().summon(which),
    soak: () => scene()?.debugHooks().soak(),
    step,
    cost: (frames) => {
      const show = scene();
      if (!show) return null;
      const bloom = (show as unknown as { _kit: ShowKit })._kit.bloom;
      bloom?.setEnabled(true);
      const bloomOn = timed(frames);
      bloom?.setEnabled(false);
      const bloomOff = timed(frames);
      bloom?.setEnabled(true);
      return { bloomOn, bloomOff };
    },
  };
}
