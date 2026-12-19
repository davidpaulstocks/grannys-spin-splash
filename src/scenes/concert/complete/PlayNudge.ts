/**
 * The "what next" nudge for a player who has gone idle on the ride (an ad, a slow load): a big
 * pulsing play triangle in the lower middle of the screen. Pressing it (or the screen) runs the
 * rest of the ride fast, which ends in the next place's first playable frame.
 */

import type Phaser from 'phaser';

import { createButton } from '../../../ui/Button';
import { view } from '../../../utils/view';
import { IDLE } from './complete.data';

/** Shows the nudge; `onPress` runs when it is pressed. Returns the button so the ride can remove it. */
export function showPlayNudge(
  scene: Phaser.Scene,
  onPress: () => void,
): Phaser.GameObjects.Container {
  const button = createButton(scene, {
    x: view.centreX,
    y: view.top + (view.bottom - view.top) * IDLE.buttonY,
    label: '',
    icon: 'play',
    size: 'xl',
    onClick: onPress,
  }).setDepth(IDLE.depth);
  scene.tweens.add({
    targets: button,
    scale: IDLE.pulse,
    duration: IDLE.pulseMs,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
  return button;
}

/** After `IDLE.nudgeAfterMs` of the ride (waiting while `busy()`, a chest or reveal, is true) the nudge shows once. */
export function armPlayNudge(scene: Phaser.Scene, busy: () => boolean, onPress: () => void): void {
  let shown: Phaser.GameObjects.Container | null = null;
  const check = (): void => {
    if (shown || !scene.scene.isActive()) return;
    if (busy()) {
      scene.time.delayedCall(IDLE.retryMs, check);
      return;
    }
    shown = showPlayNudge(scene, () => {
      shown?.destroy();
      onPress();
    });
  };
  scene.time.delayedCall(IDLE.nudgeAfterMs, check);
}
