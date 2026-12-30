/** How much lighter a gang member's body is drawn (pure, unit-tested): its own lift while the second pass is on, 1 for anyone else. */

import { LIFT } from './cast2.data';
import { guardActive } from './castGuard';
import { markIdOf } from './markAlias';

export type Rgb3 = readonly [number, number, number];

/** The lift for def `defId` (1 where none applies). */
export function liftOf(defId: string | undefined): number {
  if (!defId || !guardActive()) return 1;
  const m = markIdOf(defId);
  return (m && LIFT[m]) || 1;
}

/** The white of a body under a blow, as a tint: over 4 the models' shaders paint it white (`creatureMaterial.ts`), and a picture multiplied by it is as good as. */
const WHITE: Rgb3 = [6, 6, 6];

/** `tint`, or white while `t` is struck. */
export const flashed = (t: { image: { tintFill: boolean } } | null, tint: Rgb3): Rgb3 =>
  t?.image.tintFill ? WHITE : tint;

/** `tint` multiplied by the member's lift. */
export function lifted(defId: string | undefined, tint: Rgb3): Rgb3 {
  const k = liftOf(defId);
  return k === 1 ? tint : [tint[0] * k, tint[1] * k, tint[2] * k];
}
