/** Whether this session's phone has been given the painted look, and whether it is owed it (kept apart so the look lock can ask as a world begins). */

import { keepTier } from '../r3d/quality/tierNow';
import { featureOn } from '../systems/featureSwitch';
import { FALL_KEY, SLOWPAINT_ON } from './slowfight.data';

let due = false;
let fell: boolean | null = null;

export const slowPaintOn = (): boolean => featureOn('slowpaint', SLOWPAINT_ON);

function recall(): boolean {
  try {
    return sessionStorage.getItem(FALL_KEY) === '1';
  } catch {
    return false;
  }
}

/** This phone plays the painted look, launcher and all, from the next world built (and a reload). */
export const lookFallen = (): boolean => slowPaintOn() && (fell ??= recall());

/** It has been slow for long enough: it is owed the painted look at the next break. */
export const oweFall = (): void => void (due = true);
export const fallDue = (): boolean => due && !lookFallen();

/** The break is here (a world being built, or the curtain shut over a wave break): the session is the painted one from now on. */
export function takeFall(): boolean {
  if (!fallDue() || !slowPaintOn()) return false;
  due = false;
  fell = true;
  keepTier('flat');
  try {
    sessionStorage.setItem(FALL_KEY, '1');
  } catch {
    // Remembered by the page alone.
  }
  console.info('[look] slow phone: painted from here');
  return true;
}

/** Forgets the session (tests). */
export function resetFall(): void {
  due = false;
  fell = null;
  try {
    sessionStorage.removeItem(FALL_KEY);
  } catch {
    // Nothing was kept.
  }
}
