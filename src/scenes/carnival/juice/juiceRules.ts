/**
 * The chain's juice as pure rules (unit-tested): the colour and size of each link's counter, where a
 * thread between two links lies, which pooled piece is taken next, how a wall splat is sized and how
 * it fades, and whether a bomb that hit nothing was a near miss and toward whom.
 */

import { COUNTER, LINK_COLOURS, LINK_CSS, NEAR_MISS, SPLATS, THREAD } from './juice.data';

/** The colour of link `link` (from the second): gold, orange, pink, blue, mint, and round again. */
export function linkColour(link: number): number {
  const i = Math.max(0, link - 2) % LINK_COLOURS.length;
  return LINK_COLOURS[i] ?? LINK_COLOURS[0];
}

/** The same colour as CSS, for the counter's text. */
export function linkCss(link: number): string {
  const i = Math.max(0, link - 2) % LINK_CSS.length;
  return LINK_CSS[i] ?? LINK_CSS[0];
}

/** How the counter over link `link` looks: its colour, whether it is a big word, how much it grows. */
export function counterLook(link: number): { colour: string; big: boolean; grow: number } {
  const grow = Math.min(COUNTER.growMax, 1 + COUNTER.growPerLink * Math.max(0, link - 2));
  return { colour: linkCss(link), big: link >= COUNTER.bigFrom, grow };
}

/** A thread from (x0, y0) to (x1, y1): its start (inset), its length (inset at both ends) and its angle; null when too short to draw. */
export function threadLine(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): { x: number; y: number; len: number; angle: number } | null {
  const d = Math.hypot(x1 - x0, y1 - y0);
  const len = d - THREAD.insetPx * 2;
  if (len < THREAD.thickPx) return null;
  const angle = Math.atan2(y1 - y0, x1 - x0);
  return {
    x: x0 + Math.cos(angle) * THREAD.insetPx,
    y: y0 + Math.sin(angle) * THREAD.insetPx,
    len,
    angle,
  };
}

/** A thread `ageS` into its life: how much of it is drawn (0 to 1) and how visible; null once gone. */
export function threadAt(ageS: number): { drawn: number; alpha: number } | null {
  if (ageS >= THREAD.lifeS) return null;
  const drawn = Math.min(1, ageS / THREAD.drawS);
  const fade = ageS <= THREAD.drawS ? 1 : 1 - (ageS - THREAD.drawS) / (THREAD.lifeS - THREAD.drawS);
  return { drawn, alpha: THREAD.alpha * Math.max(0, fade) };
}

/** Something pooled: in use or not, and when it was taken. */
export interface Pooled {
  on: boolean;
  bornS: number;
}

/** The piece to take next: a free one, else the one taken longest ago. */
export function takeOldest<T extends Pooled>(pool: readonly T[]): T | null {
  let best: T | null = null;
  for (const p of pool) {
    if (!p.on) return p;
    if (!best || p.bornS < best.bornS) best = p;
  }
  return best;
}

/** A wall splat for a creature `size` px across: its scale against the baked splat (`splatPx` across). */
export function splatScale(size: number, splatPx: number): number {
  const k = (size * SPLATS.sizeShare) / Math.max(1, splatPx);
  return Math.max(SPLATS.minScale, Math.min(SPLATS.maxScale, k));
}

/** A splat `ageS` into a life of `lifeS`: its alpha (held, then fading to nothing); null once gone. */
export function splatAlpha(ageS: number, lifeS: number): number | null {
  if (ageS >= lifeS) return null;
  const hold = lifeS * SPLATS.holdShare;
  if (ageS <= hold) return SPLATS.alpha;
  const k = (ageS - hold) / (lifeS - hold);
  return SPLATS.alpha * (1 - k) * (1 - k * 0.5);
}

/** A creature a near miss could have been meant for. */
export interface MissSpot {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** The creature a bomb landing at (x, y) only just missed (its edge within `NEAR_MISS.px`, not on it), nearest first; null when none. */
export function nearMiss<T extends MissSpot>(
  x: number,
  y: number,
  spots: readonly T[],
): { spot: T; gap: number } | null {
  let best: { spot: T; gap: number } | null = null;
  for (const s of spots) {
    const gap = Math.hypot(s.x - x, s.y - y) - s.r;
    if (gap <= 0 || gap > NEAR_MISS.px) continue;
    if (!best || gap < best.gap) best = { spot: s, gap };
  }
  return best;
}
