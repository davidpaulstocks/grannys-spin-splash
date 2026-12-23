/**
 * Opens the Line-Up over the Carnival (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 8.2): the
 * scene is paused (Poki is told gameplay stopped, the band and the water go quiet) and the overlay is
 * launched; closing it resumes the same frame, tells Poki gameplay started again if it had been
 * running, and hands back the launcher put in her hands, if any. Never while an ad runs or while the
 * scene is already paused. The overlay's scene is added the first time it is wanted.
 */

import Phaser from 'phaser';

import { audioBus } from '../../../audio/AudioBus';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { waterSound } from '../../../audio/WaterSound';
import * as poki from '../../../poki';
import { adIsRunning } from '../../../systems/AdManager';
import { PAUSE_FADE_MS } from '../../concert/concertPlay.data';
import { LINEUP_KEY, LineUpScene, type LineUpData } from '../../LineUpScene';

/** Opens the Line-Up over `scene` with `gold` held; `onEquip` runs after it closes if a launcher was put in her hands. */
export function openLineUp(scene: Phaser.Scene, gold: number, onEquip: (id: string) => void): void {
  if (scene.scene.isPaused() || adIsRunning()) return;
  const mgr = scene.scene.manager;
  if (!(LINEUP_KEY in mgr.keys)) mgr.add(LINEUP_KEY, LineUpScene, false);
  const wasLive = poki.isGameplayRunning();
  poki.gameplayStop();
  waterSound.setFiring(false);
  audioBus.fadeOut(PAUSE_FADE_MS);
  audioOrchestra.stop();
  scene.scene.pause();
  const data: LineUpData = {
    gold,
    onClose: (id) => {
      // The launcher goes in her hands once the scene is running again (its pictures load then).
      if (id) scene.events.once(Phaser.Scenes.Events.RESUME, () => onEquip(id));
      scene.scene.resume();
      audioBus.fadeIn(PAUSE_FADE_MS);
      audioOrchestra.start();
      if (wasLive) poki.gameplayStart();
    },
  };
  scene.scene.launch(LINEUP_KEY, data);
}
