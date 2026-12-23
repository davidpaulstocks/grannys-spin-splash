/**
 * The launcher in Granny's hands, as far as its band is concerned: set when the launcher is put in
 * her hands (CarnivalFire.useWater), read by every band on screen (the pull, the slack band, the
 * teaching hand's band), which then wear its style. The style follows the picture shown, so a new
 * launcher that borrows an older one's painting wears the band that suits that painting.
 */

import { paintingIdOf } from '../../launchers/catalogRules';
import type { BandStyle } from './band.types';
import { bandStyleFor } from './bandStyle';

let current = 'shark_soaker';
let cached: { id: string; style: BandStyle } | null = null;

/** Launcher `id` is now the one in Granny's hands. */
export function setBandLauncher(id: string): void {
  current = id;
}

/** The band the launcher in Granny's hands wears. */
export function currentBandStyle(): BandStyle {
  if (!cached || cached.id !== current)
    cached = { id: current, style: bandStyleFor(paintingIdOf(current)) };
  return cached.style;
}
