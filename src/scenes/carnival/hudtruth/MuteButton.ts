/**
 * A sound toggle on the Carnival's pause card (the assessment: a player had no way to silence the game): one round
 * button, a loudspeaker with waves while the sound is on and with a slash while it is off. It mutes through the
 * audio bus's own player mute, so an ad's unmute cannot undo it. Session only: nothing is saved.
 */

import type Phaser from 'phaser';

import { audioBus } from '../../../audio/AudioBus';
import { featureOn } from '../../../systems/featureSwitch';
import { createIconButton, type IconDrawer } from '../../../ui/IconButton';
import { mutedIcon, soundIcon } from '../../../ui/glass/glassIcons';
import { glassOn } from '../../../ui/glass/glassOn';
import { drawSpeakerIcon } from '../../../ui/icons';
import { MIN_TAP } from '../../../ui/menu/menuFrame';
import { PAUSE_MUTE_ON, PAUSE_MUTE_PARAM } from './hudtruth.data';

/** A loudspeaker struck through with a slash. */
export const drawMutedIcon: IconDrawer = (g, size, colour) => {
  drawSpeakerIcon(g, size, colour);
  g.lineStyle(size * 0.16, 0xff8a3d, 1);
  g.beginPath();
  g.moveTo(-size * 0.55, -size * 0.5);
  g.lineTo(size * 0.55, size * 0.5);
  g.strokePath();
};

export const pauseMuteOn = (): boolean => featureOn(PAUSE_MUTE_PARAM, PAUSE_MUTE_ON);

/** Adds the toggle at (x, y) on `scene`. */
export function addMuteButton(scene: Phaser.Scene, x: number, y: number): void {
  let button: Phaser.GameObjects.Container | null = null;
  const [off, on] = glassOn() ? [mutedIcon, soundIcon] : [drawMutedIcon, drawSpeakerIcon];
  const build = (): void => {
    button?.destroy();
    button = createIconButton(scene, {
      x,
      y,
      icon: audioBus.playerMuted ? off : on,
      variant: audioBus.playerMuted ? (glassOn() ? 'reward' : 'primary') : 'secondary',
      diameter: MIN_TAP,
      onClick: () => {
        audioBus.setPlayerMute(!audioBus.playerMuted);
        build();
      },
    });
  };
  build();
}
