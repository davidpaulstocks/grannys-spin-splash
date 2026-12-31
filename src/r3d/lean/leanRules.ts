/** The lean 3D's rules (pure, unit-tested): who plays on one canvas, how big the plate is, when it is painted again. */

import type { Tier } from '../quality/quality.data';
import { slowPlateFrames } from '../../slowgear/slowGear';
import { PLATE } from './lean.data';

/**
 * Whether the page draws into one canvas. `asked` is the link's word (`0` off, `1` on whatever the device). It is
 * settled once, when the canvas is made, before any frame rate is known: so every Android phone has it, those that say
 * they are strong as well (many are not, and step down later), and whatever starts below full.
 */
export function leanFor(
  on: boolean,
  asked: string | null,
  threeD: boolean,
  android: boolean,
  start: Tier,
): boolean {
  if (!on || !threeD || asked === '0') return false;
  return asked === '1' || android || start !== 'full';
}

/** The plate's size for a canvas of this one (never under 1). */
export function plateSize(width: number, height: number, scale: number): [number, number] {
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
}

/** How far a picture has moved between two looks at the same points (clip space, -1 to 1), as a share of the view: the most any of them has. */
export function moved(a: readonly number[], b: readonly number[]): number {
  let most = 0;
  for (let i = 0; i < a.length; i++) most = Math.max(most, Math.abs((a[i] ?? 0) - (b[i] ?? 0)) / 2);
  return most;
}

/** How long ago the plate was painted; null: never, or something on it changed. */
export interface Since {
  readonly ms: number;
  readonly frames: number;
}

/** Whether the plate must be painted again: never painted, its rest is over, or the camera has moved it. */
export function plateDue(
  since: Since | null,
  slid: { readonly plane: number; readonly depth: number },
): boolean {
  if (!since || slid.plane >= PLATE.planeShare) return true;
  if (since.ms >= PLATE.restMs && since.frames >= slowPlateFrames(PLATE.restFrames)) return true;
  return (
    slid.depth >= PLATE.depthShare && since.ms >= PLATE.slideMs && since.frames >= slowPlateFrames(PLATE.slideFrames)
  );
}
