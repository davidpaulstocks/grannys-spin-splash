/** Which wheel card is built: the uplifted one (a big arc of named worlds and the aeroplane's fly-over) or the earlier one (a small wheel and a paper map). Kept out of the win moment and the launch overlay. */

import type Phaser from 'phaser';

import type { Rect } from '../win/winLayout';
import type { WheelNext } from '../../../types/save';
import { WheelCard, type WheelHooks } from './WheelCard';
import { rewardOn } from '../reward/rewardSwitch';
import { WheelShow } from './WheelShow';
import { UPLIFT_TIME, WHEEL_TIME, type WheelTimes } from './wheel.data';
import { upliftOn } from './wheelUplift';

/** Either card: the win moment and the launch overlay drive them through the same calls. */
export type WheelCardLike = WheelCard | WheelShow;

/** Builds the wheel card for a choice (`times`: a launch's own; left out, the wheel of a win). */
export function makeWheelCard(
  scene: Phaser.Scene,
  rect: Rect,
  depth: number,
  choice: WheelNext,
  fromId: string,
  t0: number,
  hooks: WheelHooks,
  times?: WheelTimes,
): WheelCardLike {
  // Without times of its own it is the wheel of a win, and its spin is earned (`spin/`).
  const earned = !times && rewardOn();
  if (upliftOn()) return new WheelShow(scene, rect, depth, choice, fromId, t0, hooks, times ?? UPLIFT_TIME, earned);
  return new WheelCard(scene, rect, depth, choice, fromId, t0, hooks, times ?? WHEEL_TIME);
}
