/**
 * The bar's seam for the parts that arrive late (`late/`): `onNotch` runs when the gold the bar shows
 * first passes 25, 50, 75 or 90% of a launcher's price (the band leans in, `unlock/notchNotes.ts`).
 * Null until late code sets it; set back to null when that code is destroyed.
 */

import type { NotchStep } from './shop.data';

export const barCues: { onNotch: ((step: NotchStep, id: string) => void) | null } = {
  onNotch: null,
};
