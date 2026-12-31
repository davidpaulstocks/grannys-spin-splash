/** The easy aim as pure rules (no Phaser, unit-tested): a finger's pull to an angle with a vertical bias, and the tap on the launcher. */

import { featureOn } from '../../../systems/featureSwitch';
import { EASY_AIM, EASY_AIM_ON, EASY_AIM_PARAM } from './easyaim.data';

export const easyAimOn = (): boolean => featureOn(EASY_AIM_PARAM, EASY_AIM_ON);

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (v: number): number => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

/**
 * The shot's direction (screen radians) for a finger's drag: `dx` = anchor minus finger, `down` = how far the finger went below the
 * anchor, `fullPx` the full pull. A short pull, or sideways drift under `driftDead` of the pull's length, is straight up (a short pull is a quarter of the full one, or 60 CSS px if that is more); the turn
 * then ramps by a smooth curve of the sideways share and of the pull's length, and stops at the cone's edge.
 */
export function easyAngle(
  dx: number,
  down: number,
  fullPx: number,
  portrait: boolean,
  pxPerCss = 1,
): number {
  const len = Math.hypot(dx, Math.max(0, down));
  const straight = Math.max(EASY_AIM.straightBelow * fullPx, EASY_AIM.straightMinCssPx * pxPerCss);
  const turned = Math.max(EASY_AIM.fullTurnAt * fullPx, straight * 2);
  const lengthFactor = smooth((len - straight) / Math.max(1, turned - straight));
  const ratio = len > 0 ? Math.abs(dx) / len : 0;
  const side = smooth((ratio - EASY_AIM.driftDead) / (EASY_AIM.driftFull - EASY_AIM.driftDead));
  const max = EASY_AIM.maxRad[portrait ? 'upright' : 'sideways'];
  return -Math.PI / 2 + Math.sign(dx) * max * side * lengthFactor;
}

/** True when a tap at (`x`, `y`) is on the launcher: within `radius` of its muzzle. */
export function tapOnLauncher(
  x: number,
  y: number,
  muzzle: { x: number; y: number },
  radius: number,
): boolean {
  return Math.hypot(x - muzzle.x, y - muzzle.y) <= radius;
}
