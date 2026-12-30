/**
 * Pause in the Carnival: ESC, or the window being lost (a hidden tab), pauses the scene under the
 * shared pause screen (a single resume button), tells Poki gameplay stopped, and silences the band
 * and the water. The pause screen resumes the scene and tells Poki gameplay started again only if
 * it had been running. Not while an ad runs: the ad owns the screen and the sound.
 */

import Phaser from 'phaser';

import { audioBus } from '../../audio/AudioBus';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { waterSound } from '../../audio/WaterSound';
import * as poki from '../../poki';
import { adIsRunning } from '../../systems/AdManager';
import { watchAwayPause } from '../../systems/awayPause';
import { frostWaiting, takeFrost } from '../../ui/glass/frost';
import { PAUSE_FADE_MS } from '../concert/concertPlay.data';
import { BAND_ON } from './band/band.data';

/** The scene the pause screen resumes. */
const SCENE_KEY = 'CarnivalScene';

/** Pauses `scene` now (a no-op when it is paused already, or an ad is running). */
export function pauseCarnival(scene: Phaser.Scene): void {
  if (scene.scene.isPaused() || frostWaiting() || adIsRunning()) return;
  const wasLive = poki.isGameplayRunning();
  poki.gameplayStop();
  waterSound.setFiring(false);
  audioBus.fadeOut(PAUSE_FADE_MS);
  audioOrchestra.stop();
  takeFrost(scene, () => {
    scene.scene.pause();
    scene.scene.launch('PauseScene', {
      gameplayLive: wasLive,
      sceneKey: SCENE_KEY,
      menus: false,
      band: BAND_ON,
    });
  });
}

/** Wires ESC and the lost window to `pauseCarnival` for this scene's life. */
export function installCarnivalPause(scene: Phaser.Scene): void {
  const pause = (): void => pauseCarnival(scene);
  const key = scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
  key?.on('up', pause);
  const stopWatching = watchAwayPause(pause);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    stopWatching();
    key?.off('up', pause);
    if (key) scene.input.keyboard?.removeKey(key);
  });
}
