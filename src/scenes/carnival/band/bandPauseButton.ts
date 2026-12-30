/** The friends' collection's way in from the Carnival's pause card: one round button with two friends, no word. */

import type Phaser from 'phaser';

import { createIconButton } from '../../../ui/IconButton';
import { friendsIcon } from '../../../ui/glass/glassIcons';
import { glassOn } from '../../../ui/glass/glassOn';
import { drawFriendsIcon } from '../../../ui/icons';
import { MIN_TAP } from '../../../ui/menu/menuFrame';

/** Adds the Band button at (x, y) on `scene`; `open` runs when it is pressed. */
export function addBandButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  open: () => void,
): Phaser.GameObjects.Container {
  const b = createIconButton(scene, {
    x,
    y,
    icon: glassOn() ? friendsIcon : drawFriendsIcon,
    diameter: MIN_TAP,
    onClick: open,
  });
  b.setScale(0);
  scene.tweens.add({ targets: b, scale: 1, delay: 120, duration: 300, ease: 'Back.Out' });
  return b;
}
