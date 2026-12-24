/**
 * The launcher in Granny's hands, as far as its band is concerned: set when the launcher is put in
 * her hands (CarnivalFire.useWater), read by every band on screen (the pull, the slack band, the
 * teaching hand's band), which then wear its style. The style follows the picture shown, so a new
 * launcher that borrows an older one's painting wears the band that suits that painting.
 */

import { engOn } from '../../launchers/engArm';
import type { BandStyle } from './band.types';
import { bandFor } from './bandFor';
import type { TetherLook } from './tether.data';

let current = 'shark_soaker';
let cached: { id: string; style: BandStyle; tether: TetherLook } | null = null;

/** Launcher `id` is now the one in Granny's hands. */
export function setBandLauncher(id: string): void {
  current = id;
}

/** The launcher in Granny's hands (its engine's sounds follow it). */
export function launcherInHand(): string {
  return current;
}

/** The launcher in Granny's hands: its band's own style and, under the `eng` arm, its engine's tether (`bandFor`). */
function now(): { style: BandStyle; tether: TetherLook } {
  if (!cached || cached.id !== current) cached = { id: current, ...bandFor(current, engOn()) };
  return cached;
}

/** The band the launcher in Granny's hands wears. */
export function currentBandStyle(): BandStyle {
  return now().style;
}

/** How its tether is drawn (today's band with the `eng` arm off). */
export function currentTether(): TetherLook {
  return now().tether;
}
