/** The canvas's pixel density on a slow phone (pure rule, unit-tested; the live facts are read by `renderCap`). */

import { tierNow } from '../r3d/quality/tierNow';
import type { Tier } from '../r3d/quality/quality.data';
import { FLAT_RENDER_SCALE } from './phone1.data';
import { phone1On } from './phone1';

/** The cap for `tier` on a handheld whose usual cap is `usual`: only a device that is not at full tier gets the low density. */
export function capFor(tier: Tier, usual: number, on: boolean): number {
  if (!on || tier === 'full') return usual;
  return Math.min(usual, FLAT_RENDER_SCALE);
}

/** The cap for this handheld now (its start tier, or the session's lower one kept from a step down). */
export function renderCap(usual: number): number {
  try {
    return capFor(tierNow(), usual, phone1On());
  } catch {
    return usual;
  }
}
