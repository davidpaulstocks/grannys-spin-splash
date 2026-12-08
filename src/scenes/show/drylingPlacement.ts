/**
 * Where a Dry-ling stands and what it does to the band each frame (kept out of `ShowDrylings` so
 * that stays short): the spot beside an instrument for the small one, the spot over an instrument
 * for Sir Blowdry, and the winding-down scales the live ones set on the instruments.
 */

import { SMALL_DRYLING } from '../../entities/dryling/dryling.data';
import { settleSide, windScaleAt, type Spot } from '../../entities/dryling/drylingRules';
import type { Spinner } from '../../entities/spinner/Spinner';

/** How far over an instrument's middle Sir Blowdry hovers (up), px. */
export const BOSS_HOVER_LIFT_PX = 14;

/** Where the small Dry-ling settles beside `target`: toward the middle of the stage, a little low. */
export function smallSpot(target: Spinner, centreX: number): Spot {
  const side = settleSide(target.x, centreX);
  const radius = target.def.r * target.scaleX;
  return {
    x: target.x + side * (radius * SMALL_DRYLING.sideGap + SMALL_DRYLING.heightPx * 0.4),
    y: target.y + radius * 0.25,
  };
}

/** Where Sir Blowdry hovers over `target`. */
export function bossSpot(target: Spot): Spot {
  return { x: target.x, y: target.y - BOSS_HOVER_LIFT_PX };
}

/** Back to an ordinary wind-down on every instrument. */
export function resetBand(band: readonly Spinner[]): void {
  for (const spinner of band) {
    spinner.decayScale = 1;
    spinner.dried = false;
  }
}

/** What the live Dry-lings do to the band's winding down: the small one dries its instrument, the boss's warm air dries the ones near him. */
export function dryTheBand(
  band: readonly Spinner[],
  small: { readonly target: Spinner | null },
  boss: { readonly at: Spot; readonly spacing: number } | null,
): void {
  resetBand(band);
  if (small.target) {
    small.target.decayScale = SMALL_DRYLING.dryDecayScale;
    small.target.dried = true;
  }
  if (boss) {
    for (const spinner of band) {
      spinner.decayScale = Math.max(
        spinner.decayScale,
        windScaleAt(spinner, boss.at, boss.spacing),
      );
    }
  }
}
