/** When the 3D stage may show over the painted Garden (pure, unit-tested): once the loading screen has gone and Phaser itself has drawn a few frames (so the HUD and the creatures are on screen), or after a cap. Until then the painted backdrop is what is seen, never a bare stage. */

import { STAGE_GATE } from './phone1.data';

export function stageGateOpen(
  frames: number,
  ageMs: number,
  loadingUp: boolean,
  on: boolean,
  /** The stage's canvas is sized and has drawn a frame: until it has, the painted backdrop must stay (never a void behind the action). */
  drawn = true,
): boolean {
  if (!on) return true;
  if (!drawn) return false;
  if (ageMs >= STAGE_GATE.capMs) return true;
  return !loadingUp && frames >= STAGE_GATE.frames;
}
