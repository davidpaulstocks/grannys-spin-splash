/**
 * Two things the carnival did not survive (found 2026-12-22 by turning an emulated phone and
 * hiding the tab in the middle of a boss):
 *
 *  - A phone turned over. The scene lays itself out once, so after a turn the boss stood off the
 *    left edge, the blaster off-centre and the play area in a band across the middle. The world
 *    now starts again the new way up with the gold held; while a round's wrap-up is showing the
 *    restart waits until play is back (a won world restarts itself anyway), so no win is replayed.
 *  - A hidden tab. The picture stops (the browser stops asking for frames) but the band played
 *    on. The sound is now suspended while the page is hidden and resumed when it is back.
 */

import Phaser from 'phaser';

import { audioBus } from '../../audio/AudioBus';
import { CONTEXT_REBUILD } from '../../systems/gameGuards';
import { hiddenAudioAction, turnPlan } from './sceneGuardRules';
import { showScreenCover } from '../../utils/screenCover';
import { winHeld } from './reward/winPlay';
import { turnData } from './turn/turnResume';

interface CarnivalLike {
  readonly state: { gold: number; mode: string };
}

/** Restarts `scene` (same place, the gold held) when the screen is turned; removed when the scene shuts down. */
export function restartOnTurn(scene: Phaser.Scene): void {
  const size = scene.scale.gameSize;
  const builtPortrait = size.height > size.width;
  const state = (scene as unknown as CarnivalLike).state;
  const go = (): void => {
    off();
    const data = (scene.scene.settings.data ?? {}) as Record<string, unknown>;
    // The same wave of the same lap, behind a cover (scene/turn/): a turn no longer costs the run.
    showScreenCover();
    scene.scene.restart({ ...data, ...turnData(scene), gold: state.gold });
  };
  const check = (): void => {
    const now = scene.scale.gameSize;
    const plan = turnPlan(builtPortrait, now.width, now.height, state.mode, winHeld());
    scene.events.off(Phaser.Scenes.Events.UPDATE, check);
    if (plan === 'restart') go();
    // Turned during a wrap-up: look again each frame until play is back (or the phone is turned back).
    else if (plan === 'wait') scene.events.on(Phaser.Scenes.Events.UPDATE, check);
  };
  // The drawing context came back (systems/gameGuards.ts): the world is rebuilt on the same wave.
  // Lost during a wrap-up or behind the pause screen it waits for play, as a turn does (a paused scene has no updates).
  const rebuild = (): void => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, rebuild);
    if (state.mode === 'play' && !winHeld() && scene.sys.isActive()) go();
    else scene.events.on(Phaser.Scenes.Events.UPDATE, rebuild);
  };
  const off = (): void => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, check);
    scene.events.off(Phaser.Scenes.Events.UPDATE, check);
    scene.events.off(Phaser.Scenes.Events.UPDATE, rebuild);
    scene.game.events.off(CONTEXT_REBUILD, rebuild);
  };
  scene.scale.on(Phaser.Scale.Events.RESIZE, check);
  scene.game.events.on(CONTEXT_REBUILD, rebuild);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
}

/** Only a context suspended here is resumed here: one the browser has not yet allowed to start is left alone. Kept across worlds. */
let suspendedHere = false;

/** Suspends the sound while the page is hidden; removed when the scene shuts down. */
export function quietWhileHidden(scene: Phaser.Scene): void {
  if (typeof document === 'undefined') return;
  const onChange = (): void => {
    const ctx = audioBus.context;
    if (!ctx) return;
    const action = hiddenAudioAction(document.hidden, ctx.state);
    if (action === 'suspend') {
      suspendedHere = true;
      void ctx.suspend().catch(() => undefined);
    } else if (action === 'resume' && suspendedHere) {
      suspendedHere = false;
      void ctx.resume().catch(() => undefined);
    }
  };
  document.addEventListener('visibilitychange', onChange);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    document.removeEventListener('visibilitychange', onChange);
  });
}
