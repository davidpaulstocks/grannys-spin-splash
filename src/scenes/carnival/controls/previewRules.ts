/** Pure path of a shot for the dotted preview: the line to the first thing it reaches and its first ricochet (no Phaser, unit-tested). */

import { RICOCHET_RANGE } from '../power.data';
import { CTL } from './controls.data';
import type { Pt } from './slingRules';

export interface Thing {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly kind: string;
}

export interface Preview {
  /** The polyline: the muzzle, the contact, and the ricochet's end if any. */
  readonly points: Pt[];
  /** Where it ends (the marker). */
  readonly end: Pt;
  /** What it reaches first (null in the open). */
  readonly hit: Thing | null;
  readonly bounced: boolean;
}

/** Walks a ray from `origin` and ends it where it first touches a thing grown by `reach`. */
export function previewPath(
  origin: Pt,
  angle: number,
  things: readonly Thing[],
  o: { reach: number; ricochet: boolean; farPx?: number },
): Preview {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  let best: { h: Thing; t: number } | null = null;
  for (const h of things) {
    const rx = h.x - origin.x;
    const ry = h.y - origin.y;
    const along = rx * ux + ry * uy;
    if (along <= 0) continue;
    const perp = Math.abs(rx * uy - ry * ux);
    const rr = h.r + o.reach;
    if (perp > rr) continue;
    const t = Math.max(0, along - Math.sqrt(rr * rr - perp * perp));
    if (o.farPx !== undefined && t > o.farPx) continue;
    if (!best || t < best.t) best = { h, t };
  }
  const far = o.farPx ?? CTL.farPx;
  const t = best ? best.t : far;
  const contact = { x: origin.x + ux * t, y: origin.y + uy * t };
  const points: Pt[] = [origin, contact];
  let end: Pt = contact;
  let bounced = false;
  if (best && o.ricochet && best.h.kind === 'target') {
    let next: Thing | null = null;
    let nextD = RICOCHET_RANGE;
    for (const h of things) {
      if (h === best.h || h.kind !== 'target') continue;
      const d = Math.hypot(h.x - best.h.x, h.y - best.h.y);
      if (d < nextD) {
        nextD = d;
        next = h;
      }
    }
    if (next) {
      const a = Math.atan2(next.y - best.h.y, next.x - best.h.x);
      end = { x: next.x - Math.cos(a) * next.r, y: next.y - Math.sin(a) * next.r };
      points.push(end);
      bounced = true;
    }
  }
  return { points, end, hit: best ? best.h : null, bounced };
}

/** Evenly spaced dots along a polyline, shifted by `phase` px (so they march); at most `max`. */
export function dotsAlong(points: readonly Pt[], gap: number, phase: number, max: number): Pt[] {
  return beadsAlong(points, gap, phase, max).beads;
}

/** A polyline's length, px. */
export function pathLength(points: readonly Pt[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as Pt;
    const b = points[i] as Pt;
    len += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return len;
}

/** As `dotsAlong`, with each bead's distance along the line (`d`) and the line's length, so beads can taper toward the end. */
export function beadsAlong(
  points: readonly Pt[],
  gap: number,
  phase: number,
  max: number,
): { beads: (Pt & { d: number })[]; total: number } {
  const out: (Pt & { d: number })[] = [];
  let nextAt = gap - (((phase % gap) + gap) % gap);
  let travelled = 0;
  for (let i = 1; i < points.length && out.length < max; i++) {
    const a = points[i - 1] as Pt;
    const b = points[i] as Pt;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    while (len > 0 && nextAt <= travelled + len && out.length < max) {
      const f = (nextAt - travelled) / len;
      out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, d: nextAt });
      nextAt += gap;
    }
    travelled += len;
  }
  return { beads: out, total: pathLength(points) };
}
