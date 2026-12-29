/** How the stage draws a grounded creature (the one call `Creatures3d` makes in place of the depth stage's breath and lean). */

import { bodyLook } from '../depth/depthRules';
import { lookOf, NO_LOOK, type Looking } from './groundedRules';
import { stateOf, tallOf } from './groundedState';
import type { CarnivalTarget } from '../CarnivalTarget';

export { NO_LOOK, type Looking };

/** The look of `a` (the creature on the stage) with `l` (what the stage remembers of it). */
export function lookFor(
  a: { readonly target: CarnivalTarget | null; readonly size: number },
  l: { readonly vx: number; readonly vy: number; readonly ageS: number; readonly phase: number },
): Looking {
  const base = bodyLook(l.vx, l.vy, l.ageS, l.phase);
  const s = a.target && stateOf(a.target);
  if (!a.target || !s) return { ...NO_LOOK, ...base };
  return lookOf({
    cls: s.cls,
    id: a.target.def.id,
    size: a.size,
    tall: tallOf(a.target),
    ageS: l.ageS,
    phase: l.phase,
    vx: l.vx,
    vy: l.vy,
    base,
    stride: s.stride,
    footMs: s.footMs,
    landMs: s.landMs,
    hop: s.hop,
    walking: s.walking,
  });
}
