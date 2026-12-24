/**
 * The volley (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5) as pure rules: its balloons
 * land in a row across the aimed spot, `VOLLEY.spacingPx` apart and square to the throw, one after
 * another from one end like a drum roll. Unit-tested in `tests/unit/payVolley.test.ts`.
 */

import type { Pt } from '../launcherRules';
import { VOLLEY } from './payload.data';

/**
 * Where each of `n` balloons lands for a throw along `angle` aimed at `at`: a row square to the throw,
 * centred on `at`, `spacing` px apart, in the order they leave (from the left of the throw to its right).
 */
export function volleyLandings(
  at: Pt,
  angle: number,
  n: number,
  spacing: number = VOLLEY.spacingPx,
): Pt[] {
  const count = Math.max(1, Math.round(n));
  // Square to the throw: for a throw straight up the screen this runs from left to right.
  const ux = -Math.sin(angle);
  const uy = Math.cos(angle);
  return Array.from({ length: count }, (_, i) => {
    const off = (i - (count - 1) / 2) * spacing;
    return { x: at.x + ux * off, y: at.y + uy * off };
  });
}

/** When each balloon leaves, ms after the release. */
export function volleyDelays(n: number, gapMs: number = VOLLEY.gapMs): number[] {
  return Array.from({ length: Math.max(1, Math.round(n)) }, (_, i) => i * gapMs);
}

/** The rings the preview adds beside its reticle: every landing not on the aimed spot itself. */
export function volleyRings(landings: readonly Pt[], at: Pt): Pt[] {
  return landings.filter((p) => Math.hypot(p.x - at.x, p.y - at.y) > 1);
}
