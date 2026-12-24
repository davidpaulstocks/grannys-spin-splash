/**
 * Everything that keeps a running game alive, installed once from `main.ts`: the frame guard (one bad
 * frame must not freeze the game), the pause watchdog, the texture guard (no "Texture key already in use"),
 * the lost drawing context and the frame-time watch that drops a slow phone into the light mode.
 */

import Phaser from 'phaser';

import { hideScreenCover, showScreenCover } from '../utils/screenCover';
import { contextPlan } from './contextRules';
import { newDowngrade, stepDowngrade } from './frameDowngradeRules';
import { lightFx, tripLightFx } from './lightFx';
import { guardLoop } from './loopGuard';
import { installPauseWatchdog } from './pauseWatchdog';
import { installTextureGuard } from './textureGuard';

/** Emitted on `game.events` when the context is back and the scene on screen should rebuild its world. */
export const CONTEXT_REBUILD = 'context-rebuild';
const CHECK_MS = 500;

/** Installs every guard on `game`. Call once, right after the game is made. */
export function guardGame(game: Phaser.Game): void {
  guardLoop(game); // one bad frame must not freeze the game for good
  installPauseWatchdog(game); // resumes a play scene paused with no pause screen
  installTextureGuard();
  watchContext(game);
  watchFrameTime(game);
}

/** A lost drawing context: a cover at once, the world rebuilt when it comes back, a reload if it does not. */
function watchContext(game: Phaser.Game): void {
  const r = game.renderer;
  if (!(r instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
  let lostAt = -1;
  let timer = 0;
  const check = (): void => {
    if (lostAt < 0) return;
    const plan = contextPlan(performance.now() - lostAt, !r.contextLost, document.hidden);
    if (plan === 'wait') {
      timer = window.setTimeout(check, CHECK_MS);
      return;
    }
    lostAt = -1;
    if (plan === 'reload') window.location.reload();
    else {
      hideScreenCover();
      game.events.emit(CONTEXT_REBUILD);
    }
  };
  r.on(Phaser.Renderer.Events.LOSE_WEBGL, () => {
    console.info('[context] lost');
    lostAt = performance.now();
    showScreenCover();
    window.clearTimeout(timer);
    timer = window.setTimeout(check, CHECK_MS);
  });
  r.on(Phaser.Renderer.Events.RESTORE_WEBGL, () => {
    console.info('[context] restored');
    window.clearTimeout(timer);
    check();
  });
}

/** Watches the frame time and, on a phone that stays slow, switches the light mode on for the session. */
function watchFrameTime(game: Phaser.Game): void {
  const s = newDowngrade();
  const onStep = (_time: number, delta: number): void => {
    if (!stepDowngrade(s, delta, document.hidden)) return;
    const already = lightFx();
    tripLightFx();
    game.events.off(Phaser.Core.Events.STEP, onStep);
    console.info(
      `[light] on (${Math.round(s.avgMs)} ms a frame${already ? ', already light' : ''})`,
    );
  };
  game.events.on(Phaser.Core.Events.STEP, onStep);
}
