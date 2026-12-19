/** Whether the hands-free arcade turret prototype (variant B) replaces the rear view with Granny's hands (variant A). */

import type Phaser from 'phaser';

import { GUN_LENGTH_PX } from '../../../config';
import { pageSearch } from '../../../systems/testSave';
import { readDeviceFacts, wantsTouchControls } from '../../../ui/touchControls';
import { view } from '../../../utils/view';
import { TURRET_GUN_SHARE, TURRET_MOUNT_VIEW } from './touch.data';

/** True when the turret mount is the view: the constant (or `?turret=1` where test links work), on a handheld or phone-shaped frame. */
export function turretViewOn(game: Phaser.Game): boolean {
  const asked = TURRET_MOUNT_VIEW || new URLSearchParams(pageSearch()).get('turret') === '1';
  return asked && wantsTouchControls(readDeviceFacts(game), false);
}

/** The hand scale that makes the side-on picture the turret's size (a share of the view's height). */
export function turretHandScale(): number {
  return (TURRET_GUN_SHARE * view.height) / GUN_LENGTH_PX;
}
