/**
 * A watchdog for a game left paused with no pause screen to resume it (pure rule, unit-tested, and
 * a small installer). A paused scene shows a frozen picture, so if the pause screen failed to open
 * (or was closed without resuming) the player sees a stuck game with nothing to press. Anything
 * that holds a playable scene paused for this long with no pause screen up, while the page is
 * visible, resumes it.
 */

import type Phaser from 'phaser';

/** How often the watchdog looks, ms. */
export const WATCH_EVERY_MS = 500;
/** A paused play scene with no pause screen for this long is resumed, ms. */
export const RESCUE_AFTER_MS = 1500;
/** The scenes that can be paused under the pause screen. */
export const PLAYABLE_SCENES: readonly string[] = [
  'ConcertScene',
  'ShowScene',
  'GameScene',
  'CarnivalScene',
];

/** Overlays that hold a play scene paused on purpose (the pause screen, the Carnival's Line-Up). */
export const PAUSING_OVERLAYS: readonly string[] = ['PauseScene', 'LineUpScene'];

/** What the watchdog sees at one look. */
export interface WatchFacts {
  readonly scenePaused: boolean;
  readonly pauseScreenUp: boolean;
  readonly pageHidden: boolean;
}

/** True when this look is one stuck-paused moment (a play scene paused, nothing to resume it, page visible). */
export function isStuck(facts: WatchFacts): boolean {
  return facts.scenePaused && !facts.pauseScreenUp && !facts.pageHidden;
}

/** Given how long the stuck state has lasted at this look (0 when it is not stuck), whether to resume now. */
export function rescueDue(stuckForMs: number): boolean {
  return stuckForMs >= RESCUE_AFTER_MS;
}

/** Starts watching `game`; resumes a play scene that has been paused with no pause screen. Returns the stop function. */
export function installPauseWatchdog(game: Phaser.Game): () => void {
  const since = new Map<string, number>();
  const id = window.setInterval(() => {
    const now = performance.now();
    const pauseScreenUp = PAUSING_OVERLAYS.some(
      (k) => k in game.scene.keys && (game.scene.isActive(k) || game.scene.isVisible(k)),
    );
    for (const key of PLAYABLE_SCENES) {
      const scenePaused = game.scene.isPaused(key);
      const stuck = isStuck({ scenePaused, pauseScreenUp, pageHidden: document.hidden });
      if (!stuck) {
        since.delete(key);
        continue;
      }
      const began = since.get(key) ?? now;
      since.set(key, began);
      if (rescueDue(now - began)) {
        since.delete(key);
        game.scene.resume(key);
      }
    }
  }, WATCH_EVERY_MS);
  return () => window.clearInterval(id);
}
