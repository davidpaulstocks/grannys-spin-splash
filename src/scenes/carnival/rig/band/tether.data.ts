/**
 * How a band engine's tether is laid under the `eng` arm (`engine.data.ts` names it; read by
 * `bandFor.ts` and `BandLook.ts`). It sets the geometry only: the colour and the stuff stay the
 * launcher's own band. `elastic` is the band as today; a wrist's `double` is two thinner strands a
 * side; a crossbow's `string` is one thin line pulled straight (no thinning, never a sag) that thrums
 * after the release; a ballista's `rope` is a thick heavy line that sways slowly.
 */

import type { TetherKind } from '../../launchers/engine.data';
import type { Wobble } from './band.types';

export interface TetherLook {
  /** Its thickness against today's band. */
  readonly thick: number;
  /** Pulled straight: it does not thin as it stretches, and does not sag while loaded. */
  readonly taut: boolean;
  /** A second band a side this far beside the first, px (0: one band). */
  readonly twin: number;
  /** Its own shiver after a release (absent: the rubber's). */
  readonly shiver?: Wobble;
}

export const ELASTIC: TetherLook = { thick: 1, taut: false, twin: 0 };

export const TETHER_LOOK: Readonly<Record<TetherKind, TetherLook>> = {
  elastic: ELASTIC,
  double: { thick: 0.72, taut: false, twin: 7 },
  // A taut cord thrums: two or three small, fast swings, gone in 180 ms (5 px, so it can be seen).
  string: { thick: 0.42, taut: true, twin: 0, shiver: { px: 5, periodMs: 70, tauMs: 70, ms: 180 } },
  // A heavy line: the same, slower and smaller.
  rope: { thick: 1.6, taut: false, twin: 0, shiver: { px: 2, periodMs: 120, tauMs: 110, ms: 300 } },
  none: ELASTIC,
};
