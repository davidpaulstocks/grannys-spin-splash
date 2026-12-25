/**
 * Opens the Band screen. From the Carnival (the band pip at the end of a place) the scene is paused as
 * the Line-Up pauses it (Poki told gameplay stopped, the band and the water quiet) and resumed on
 * closing; from the pause card the game is already paused, so only the screen is laid over it. The
 * screen's scene is added the first time it is wanted. Never while an ad runs.
 */

import Phaser from 'phaser';

import { audioBus } from '../../../audio/AudioBus';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { waterSound } from '../../../audio/WaterSound';
import * as poki from '../../../poki';
import { adIsRunning } from '../../../systems/AdManager';
import { PAUSE_FADE_MS } from '../../concert/concertPlay.data';
import { BAND_ON } from './band.data';
import { BAND_KEY, BandScene, type BandData } from './BandScene';
import { installBandDebug } from './bandDebug';

/** Lays the Band screen over `scene` (already paused or not), calling `onClose` once it has gone. */
export function showBand(
  scene: Phaser.Scene,
  from: { x: number; y: number } | undefined,
  onClose: () => void,
): boolean {
  if (!BAND_ON || adIsRunning()) return false;
  const mgr = scene.scene.manager;
  if (!(BAND_KEY in mgr.keys)) mgr.add(BAND_KEY, BandScene, false);
  if (mgr.isActive(BAND_KEY)) return false;
  const data: BandData = from ? { from, onClose } : { onClose };
  scene.scene.launch(BAND_KEY, data);
  scene.scene.bringToTop(BAND_KEY);
  return true;
}

/** Pauses the running Carnival `scene` under the Band screen and resumes it when the screen closes. */
export function openBand(scene: Phaser.Scene, from?: { x: number; y: number }): boolean {
  if (!BAND_ON || scene.scene.isPaused() || adIsRunning()) return false;
  const wasLive = poki.isGameplayRunning();
  const opened = showBand(scene, from, () => {
    scene.scene.resume();
    audioBus.fadeIn(PAUSE_FADE_MS);
    audioOrchestra.start();
    if (wasLive) poki.gameplayStart();
  });
  if (!opened) return false;
  poki.gameplayStop();
  waterSound.setFiring(false);
  audioBus.fadeOut(PAUSE_FADE_MS);
  audioOrchestra.stop();
  scene.scene.pause();
  return true;
}

installBandDebug((scene) => openBand(scene));
