/** The joined aim marker as pure rules (unit-tested): the switch, sizes, the column, the arc's dots and who is highlighted. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { scaleAt, unit } from '../depthfire/depthFireRules';
import { AIM2, AIMREAD2_ON, AIMREAD2_PARAM } from './aimread2.data';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

export function aim2On(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = AIMREAD2_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(AIMREAD2_PARAM) === '0');
}

/** 0 at `a`, 1 at `b`, smooth between. */
export function smooth(x: number, a: number, b: number): number {
  const t = unit((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** The top ring's half width and the lawn ring's: the splash's share (never under the floor), drawn smaller far away. */
export function ringHalves(splash: number, u: number): { top: number; lawn: number } {
  const top = Math.max(AIM2.topMinPx, splash * AIM2.splashShare) * scaleAt(u);
  return { top, lawn: top * AIM2.lawnRatio };
}

export interface Column {
  /** The foot (on the lawn ring's centre) and the top (the true aim point). */
  readonly x: number;
  readonly footY: number;
  readonly topY: number;
  readonly length: number;
  readonly width: number;
  /** Opacity shares (0 to 1): the column's, the top ring's. */
  readonly column: number;
  readonly top: number;
}

/** The column from the lawn ring (`groundY`) up to the aim point `air`: its length is the height, and it fades out as the aim point nears the ground. */
export function columnOf(air: Pt, groundY: number, topHalf: number): Column {
  const length = Math.max(0, groundY - air.y);
  return {
    x: air.x,
    footY: groundY,
    topY: air.y,
    length,
    width: topHalf * 2 * AIM2.columnWidthShare,
    column: smooth(length, AIM2.columnFrom, AIM2.columnFull),
    top: smooth(length, AIM2.topFrom, AIM2.topFull),
  };
}

export interface Dot {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly a: number;
}

/**
 * Dots along `points` (the bomb's own arc), from `startClear` px after the launcher to `endClear` px
 * short of its end, `gap` apart, sliding along by `march`. Big near the launcher, small far away.
 */
export function arcDots(
  points: readonly Pt[],
  gap: number,
  march: number,
  max: number,
  startClear: number,
  endClear: number,
): Dot[] {
  const cum: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as Pt;
    const b = points[i] as Pt;
    cum.push((cum[i - 1] as number) + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = cum[cum.length - 1] ?? 0;
  const out: Dot[] = [];
  if (total <= startClear + endClear) return out;
  const shift = ((march % gap) + gap) % gap;
  let seg = 1;
  for (let d = startClear + shift; d <= total - endClear && out.length < max; d += gap) {
    while (seg < cum.length - 1 && (cum[seg] as number) < d) seg++;
    const a = points[seg - 1] as Pt;
    const b = points[seg] as Pt;
    const span = (cum[seg] as number) - (cum[seg - 1] as number) || 1;
    const t = unit((d - (cum[seg - 1] as number)) / span);
    const f = d / total;
    out.push({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      r: AIM2.dotMaxR + (AIM2.dotMinR - AIM2.dotMaxR) * f,
      a: AIM2.dotAlpha * (1 - 0.35 * f),
    });
  }
  return out;
}

export interface Seen {
  readonly x: number;
  readonly y: number;
  readonly half: number;
}

/**
 * Who wears a highlight: the aimed creatures (strong, at most `strongMax`), and, calmly, the nearest
 * `faintMax` others within `faintReachPx` of the aim point `at` (faint). A creature that is one of the
 * aimed ones (about the same place) is never also faint.
 */
export function pickHighlights(
  at: Pt,
  aimed: readonly Seen[],
  crowd: readonly Seen[],
): { strong: Seen[]; faint: Seen[] } {
  const strong = aimed.slice(0, AIM2.strongMax);
  const faint = crowd
    .filter(
      (c) => !strong.some((s) => Math.hypot(s.x - c.x, s.y - c.y) < Math.max(s.half, c.half) * 0.7),
    )
    .map((c) => ({ c, d: Math.hypot(c.x - at.x, c.y - at.y) }))
    .filter((e) => e.d <= AIM2.faintReachPx + e.c.half)
    .sort((a, b) => a.d - b.d)
    .slice(0, AIM2.faintMax)
    .map((e) => e.c);
  return { strong, faint };
}
