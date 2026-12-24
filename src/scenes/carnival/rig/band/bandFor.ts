/**
 * Launcher `id`'s band (pure, unit-tested in `tests/unit/bandFor.test.ts`): its own style, from the
 * picture it shows (colour and stuff: a gold chain, a vine, a licorice rope), and under the `eng` arm
 * its engine's tether, which sets the geometry only (how many strands, how thick, how straight, how it
 * shivers). The material never changes with the arm: Knight's Lance keeps its gold chain, drawn as a
 * ballista's heavy line.
 */

import { paintingIdOf } from '../../launchers/catalogRules';
import { ENGINES } from '../../launchers/engine.data';
import { engineOf } from '../../launchers/engineRules';
import type { BandStyle } from './band.types';
import { bandStyleFor } from './bandStyle';
import { ELASTIC, TETHER_LOOK, type TetherLook } from './tether.data';

/** Launcher `id`'s band style and tether, with the `eng` arm on (`eng`) or off. */
export function bandFor(id: string, eng: boolean): { style: BandStyle; tether: TetherLook } {
  const tether = eng ? TETHER_LOOK[ENGINES[engineOf(id).engine].tether] : ELASTIC;
  return { style: bandStyleFor(paintingIdOf(id)), tether };
}
