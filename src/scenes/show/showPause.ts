/** The show's pause: ESC or the pause button stops play and opens the pause overlay. */

import type Phaser from 'phaser';

import { audioBus } from '../../audio/AudioBus';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { waterSound } from '../../audio/WaterSound';
import { stopPlay, type ShowState } from './showState';

/** Phases in which the show may be paused. */
const PAUSABLE_PHASES = ['play', 'wave', 'frenzy'];
/** How long the sound fades as the pause opens, ms. */
const PAUSE_FADE_MS = 100;

/** Pauses `scene` when the show is live (or counting in) and in a pausable phase; does nothing otherwise. */
export function pauseShow(scene: Phaser.Scene, state: ShowState, counting: boolean): void {
  const pausable = PAUSABLE_PHASES.includes(state.phase);
  if ((!state.started && !counting) || !pausable) return;
  if (state.leaving || scene.scene.isPaused()) return;
  state.wasLive = state.live;
  stopPlay(state);
  audioBus.fadeOut(PAUSE_FADE_MS);
  audioOrchestra.stop();
  waterSound.setFiring(false);
  scene.scene.pause();
  scene.scene.launch('PauseScene', { gameplayLive: state.wasLive, sceneKey: 'ShowScene' });
}
