/**
 * The band strip in the lean HUD (pure): only friends already freed, the last three before this place, in
 * the bottom right corner. No cages, no silhouettes, no "+N" pills; the press zone covers the faces shown.
 */

import type { StripGeom } from '../band/bandStripRules';
import { STRIP_TAP } from '../band/bandStrip.data';
import { LEAN_STRIP_FACES } from './hudLean.data';

/** The first journey index shown at the place `current`: the newest friend freed before it ends the row. */
export function leanStart(current: number, freed: ReadonlySet<number>): number {
  const before = [...freed].filter((i) => i < current);
  const last = before.length > 0 ? Math.max(...before) : current - 1;
  return Math.max(0, last + 1 - LEAN_STRIP_FACES);
}

/** How many faces the strip shows at `current` (their slots run on from the first). */
export function leanShown(current: number, freed: ReadonlySet<number>): number {
  const at = leanStart(current, freed);
  let n = 0;
  for (let k = 0; k < LEAN_STRIP_FACES; k++) if (freed.has(at + k)) n = k + 1;
  return n;
}

/** The strip's geometry cut to `shown` faces, moved into the corner the first pill left. */
export function leanGeom(g: StripGeom, shown: number): StripGeom {
  const window = LEAN_STRIP_FACES;
  const { step, face } = g;
  const corner = g.portrait
    ? { x: g.first.x, y: g.pre.y + (g.pill - face) / 2 }
    : { x: g.post.x + (g.pill - face) / 2 - (window - 1) * step.x, y: g.first.y };
  const last = Math.max(0, shown - 1);
  const thick = Math.max(face, STRIP_TAP.minPx);
  const cx = corner.x + (last * step.x) / 2;
  const cy = corner.y + (last * step.y) / 2;
  const w = Math.max(thick, last * Math.abs(step.x) + face);
  const h = Math.max(thick, last * Math.abs(step.y) + face);
  const beyond = { x: corner.x + window * step.x, y: corner.y + window * step.y };
  return {
    ...g,
    window,
    first: corner,
    pre: corner,
    post: beyond,
    zone: shown > 0 ? { x: cx - w / 2, y: cy - h / 2, w, h } : { x: cx, y: cy, w: 0, h: 0 },
  };
}
