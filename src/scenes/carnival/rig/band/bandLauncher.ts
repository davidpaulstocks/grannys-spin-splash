/**
 * The launcher in Granny's hands, as far as its band is concerned: set when the launcher is put in
 * her hands (CarnivalFire.useWater), read by every band on screen (the pull, the slack band, the
 * teaching hand's band), which then wear its style. The style follows the picture shown, so a new
 * launcher that borrows an older one's painting wears the band that suits that painting.
 */

import { paintingIdOf } from '../../launchers/catalogRules';
import { engOn } from '../../launchers/engArm';
import { ENGINES } from '../../launchers/engine.data';
import { engineOf } from '../../launchers/engineRules';
import type { BandStyle } from './band.types';
import { bandStyleFor } from './bandStyle';
import { ELASTIC, TETHER_LOOK, type TetherLook } from './tether.data';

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

/** The launcher in Granny's hands: its band's style and, under the `eng` arm, its engine's tether. */
function now(): { style: BandStyle; tether: TetherLook } {
  if (!cached || cached.id !== current) {
    const tether = engOn() ? TETHER_LOOK[ENGINES[engineOf(current).engine].tether] : ELASTIC;
    const own = bandStyleFor(paintingIdOf(current));
    cached = { id: current, style: tether.kind ? { ...own, kind: tether.kind } : own, tether };
  }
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
