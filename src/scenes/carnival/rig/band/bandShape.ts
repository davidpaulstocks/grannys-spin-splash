/**
 * The band's shape (pure, unit-tested): its taper, how it thins and lengthens as it stretches (rubber
 * keeps its volume), how it sags when slack and shivers after a release, where it meets the pouch,
 * and where a running highlight is.
 */

import { damped } from '../slingFeelRules';
import { BEND, ELASTIC_WOBBLE, SHIMMER, STRETCH, STRIP } from './band.data';
import type { BandKind, Wobble } from './band.types';

export interface Pt {
  x: number;
  y: number;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/** The strip's width at `u` px from its fork end, as a share of its fork-end width: tapering toward the pouch. */
export function taperAt(u: number): number {
  return 1 - STRIP.taper * clamp01(u / STRIP.length);
}

/** Thickness of a band of `kind` stretched from `restPx` to `lenPx`, as a share of its rest thickness. */
export function bandThickness(kind: BandKind, restPx: number, lenPx: number): number {
  if (!(lenPx > restPx) || restPx <= 0) return 1;
  return Math.max(STRETCH[kind].thinMin, Math.sqrt(restPx / lenPx));
}

/** How much the band's pattern is lengthened at `strain` (0 to 1): stretchy rubber a lot, chain not at all. */
export function elongation(kind: BandKind, strain: number): number {
  return 1 + STRETCH[kind].elongate * clamp01(strain);
}

/**
 * How far the band's middle stands off the straight line, px: a small sag while it hangs `slack`
 * (never more than a small share of its length, gone once it is stretched `tautShare` past its rest),
 * and after a release a shiver that dies away (`wobble`: the rubber's, or a tether's own: a crossbow
 * string's short and fast, a rope's slower and smaller). A band being drawn is never slack.
 * `sinceRelease` is null when no release is under way; `side` (0 or 1) puts the two bands out of step.
 */
export function bandBend(
  lenPx: number,
  restPx: number,
  sinceRelease: number | null,
  side: 0 | 1 = 0,
  slack = true,
  wobble: Wobble = ELASTIC_WOBBLE,
): number {
  const over = restPx > 0 ? (lenPx - restPx) / (restPx * BEND.tautShare) : 1;
  const sag = slack ? Math.min(BEND.sagPx, lenPx * BEND.sagShare) * (1 - clamp01(over)) : 0;
  if (sinceRelease === null || sinceRelease < 0 || sinceRelease >= wobble.ms) return sag;
  const w = wobble;
  const shiver = w.px * damped(sinceRelease + side * w.periodMs * 0.25, w.periodMs, w.tauMs);
  return sag + shiver * Math.min(1, lenPx / 120) * (1 - sinceRelease / w.ms);
}

/** The unit normal to `a`→`b` that points down the screen (a sag falls with gravity). */
export function downNormal(a: Pt, b: Pt): Pt {
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const n = { x: -(b.y - a.y) / len, y: (b.x - a.x) / len };
  return n.y < 0 || (n.y === 0 && n.x < 0) ? { x: -n.x, y: -n.y } : n;
}

/** A point of the cup picture (`local`, its own px) on screen: the cup at `at`, turned to `angle`, at `scale`. */
export function cupPoint(at: Pt, angle: number, scale: number, local: Pt): Pt {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return {
    x: at.x + (local.x * c - local.y * s) * scale,
    y: at.y + (local.x * s + local.y * c) * scale,
  };
}

/** Where an empty pouch's picture is centred when its middle hangs at `at`, opening along `angle`. */
export function emptyCupAt(at: Pt, angle: number, scale: number): Pt {
  return { x: at.x - Math.cos(angle) * 8 * scale, y: at.y - Math.sin(angle) * 8 * scale };
}

/** The pouch's two tie points matched to the fork ties: each band goes to the rim tip on its own side. */
export function matchEnds(ties: readonly [Pt, Pt], ends: readonly [Pt, Pt]): [Pt, Pt] {
  const d = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);
  const straight = d(ties[0], ends[0]) + d(ties[1], ends[1]);
  const crossed = d(ties[0], ends[1]) + d(ties[1], ends[0]);
  return straight <= crossed ? [ends[0], ends[1]] : [ends[1], ends[0]];
}

/** The running highlight at `ms`: how far along the band (0 fork, 1 pouch) and how bright, or null between runs. */
export function shimmerAt(ms: number, phase = 0): { t: number; alpha: number } | null {
  const k = ((((ms / SHIMMER.periodMs + phase) % 1) + 1) % 1) * 1.6;
  if (k >= 1) return null;
  return { t: k, alpha: Math.sin(Math.PI * k) };
}

/** The twinkle at `ms`: where along the band and how big (0 to 1), or null while it waits. */
export function sparkleAt(ms: number, phase = 0): { t: number; size: number } | null {
  const run = ms / SHIMMER.sparkleMs + phase;
  const k = (run - Math.floor(run)) * 3;
  if (k >= 1) return null;
  // Each twinkle lands somewhere new along the band.
  const r = Math.abs(Math.sin(Math.floor(run) * 12.9898 + 78.233) * 43758.5453) % 1;
  return { t: 0.2 + 0.6 * r, size: Math.sin(Math.PI * k) };
}
