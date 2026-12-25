/** Where the three padlock pips sit under the corner cage (pure, unit-tested). */

import { view } from '../../../utils/view';
import { PIPS } from './purpose.data';

/** The pip's size for the screen's shape, px. */
export function pipSize(portrait = view.portrait): number {
  return PIPS.sizePx[portrait ? 'portrait' : 'landscape'];
}

/**
 * Pip `i` (0 to 2) under a cage centred at (x, y) and `h` tall (its size now, swollen or not): the row
 * is centred under the cage, touching its foot.
 */
export function pipSpot(
  x: number,
  y: number,
  h: number,
  i: number,
  portrait = view.portrait,
): { x: number; y: number } {
  const s = pipSize(portrait);
  const step = s + PIPS.gapPx;
  return { x: x + (i - 1) * step, y: y + h / 2 + PIPS.belowPx + s / 2 };
}
