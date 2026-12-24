/**
 * The rapid that walks (round 3, behind the `pay` arm) as pure rules: its burst's bombs land one after
 * another in a short line that starts at the aimed spot and marches on past it along the throw,
 * `RAPID.stepPx` apart, like a stitch (a volley lands in a row across, a piercer passes through). The
 * preview shows the line beyond the ring. Unit-tested in `tests/unit/payRapidMacaron.test.ts`.
 */

import type { Pt } from '../launcherRules';
import { RAPID } from './payload3.data';

/** Where each of `n` bombs of a burst lands for a throw from `origin` aimed at `at`: from `at` on along the throw. */
export function walkLandings(origin: Pt, at: Pt, n: number, step: number = RAPID.stepPx): Pt[] {
  const d = Math.max(1, Math.hypot(at.x - origin.x, at.y - origin.y));
  const ux = (at.x - origin.x) / d;
  const uy = (at.y - origin.y) / d;
  return Array.from({ length: Math.max(1, Math.round(n)) }, (_, i) => ({
    x: at.x + ux * step * i,
    y: at.y + uy * step * i,
  }));
}
