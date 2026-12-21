/**
 * travel/'s pure rules (lane 10, unit-tested): where the bus parks and how big it is so it never
 * touches a seat or the cage, where it is along its drive, the wipe, and when the hand-over goes.
 */

import { BUS_LEAVE_MS, HANDOVER_BUDGET_MS, WIPE_MS } from '../restore.data';
import type { Rect } from '../restore.types';
import { BUS_BODY, BUS_FIT, DRIVE_HOP, TWO_PI } from './travel.data';

/** A circle on the stage (a seat). */
export interface Circle {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** What the layout is worked from. */
export interface BusLayoutInput {
  readonly left: number;
  readonly right: number;
  readonly portrait: boolean;
  /** The cage's box: its foot is the ground line. */
  readonly cage: Rect;
  readonly seats: readonly Circle[];
}

/** Where the bus is and how big. */
export interface BusLayout {
  readonly width: number;
  readonly height: number;
  /** Picture px to screen px. */
  readonly scale: number;
  /** The ground line (the wheels' bottom), px. */
  readonly groundY: number;
  readonly parkedX: number;
  readonly startX: number;
  readonly endX: number;
}

/** The bus's box when its middle is at `x`. */
export function busBox(layout: BusLayout, x: number): Rect {
  return {
    x: x - layout.width / 2,
    y: layout.groundY - layout.height,
    width: layout.width,
    height: layout.height,
  };
}

function widthFor(height: number): number {
  return (height * BUS_BODY.width) / BUS_BODY.height;
}

/** True when the box `a` (grown by `gap`) touches the circle. */
function touches(a: Rect, c: Circle, gap: number): boolean {
  const nx = Math.max(a.x, Math.min(c.x, a.x + a.width));
  const ny = Math.max(a.y, Math.min(c.y, a.y + a.height));
  return Math.hypot(c.x - nx, c.y - ny) < c.r + gap;
}

/**
 * The bus parked at the screen's right on the cage's ground line, as tall as fits: it shrinks in
 * steps (never under `minHeight`) until it is clear of every seat by `seatGap` and of the cage by
 * `cageGap`.
 */
export function busLayout(i: BusLayoutInput): BusLayout {
  const groundY = i.cage.y + i.cage.height;
  let height: number = i.portrait ? BUS_FIT.heightUpright : BUS_FIT.heightSideways;
  const make = (h: number): BusLayout => {
    const width = widthFor(h);
    const parkedX = i.right - BUS_FIT.edgeGap - width / 2;
    return {
      width,
      height: h,
      scale: width / BUS_BODY.width,
      groundY,
      parkedX,
      startX: i.left - width / 2 - BUS_FIT.offscreen,
      endX: i.right + width / 2 + BUS_FIT.offscreen,
    };
  };
  let layout = make(height);
  while (height > BUS_FIT.minHeight) {
    const box = busBox(layout, layout.parkedX);
    const clearOfCage = box.x >= i.cage.x + i.cage.width + BUS_FIT.cageGap;
    const clearOfSeats = i.seats.every((s) => !touches(box, s, BUS_FIT.seatGap));
    if (clearOfCage && clearOfSeats) break;
    height = Math.max(BUS_FIT.minHeight, height - BUS_FIT.step);
    layout = make(height);
  }
  return layout;
}

/** Which way along its drive the bus is going. */
export type DrivePhase = 'arriving' | 'leaving' | 'parked';

const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;
const easeInCubic = (t: number): number => t ** 3;
const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));

/** The bus's middle x at progress `p` (0 to 1) of its drive: in decelerating, parked, or out accelerating. */
export function busXAt(layout: BusLayout, phase: DrivePhase, p: number): number {
  const t = clamp01(p);
  if (phase === 'arriving')
    return layout.startX + (layout.parkedX - layout.startX) * easeOutCubic(t);
  if (phase === 'leaving') return layout.parkedX + (layout.endX - layout.parkedX) * easeInCubic(t);
  return layout.parkedX;
}

/** How far the driving bus is lifted (px, upward) at progress `p`; zero when it is at rest. */
export function hopOffset(phase: DrivePhase, p: number): number {
  if (phase === 'parked') return 0;
  const t = clamp01(p);
  if (t <= 0 || t >= 1) return 0;
  return Math.abs(Math.sin(t * DRIVE_HOP.hops * Math.PI)) * DRIVE_HOP.px;
}

/** The door's glow at `ms` after boarding began: a slow pulse between 0.5 and 1 of `peak`. */
export function doorGlowAlpha(ms: number, periodMs: number, peak: number): number {
  return peak * (0.75 + 0.25 * Math.sin((ms / periodMs) * TWO_PI));
}

/** The wipe's progress, 0 to 1, `ms` after it began. */
export function wipeProgress(ms: number): number {
  return clamp01(ms / WIPE_MS);
}

/** How long the next place may be waited for once the wipe has covered the screen, ms. */
export function holdCapMs(): number {
  return Math.max(0, HANDOVER_BUDGET_MS - BUS_LEAVE_MS - WIPE_MS);
}

/** What the hand-over does once the wipe has covered the screen. */
export type HandoverStep = 'go' | 'wait';

/** Goes when the next place's art is in, or when the wait has used up the budget; else waits (the loading picture shows). */
export function handoverStep(artReady: boolean, waitedMs: number): HandoverStep {
  return artReady || waitedMs >= holdCapMs() ? 'go' : 'wait';
}

/** True when the loading picture should stand over the wipe (the art is still on its way once the wipe is down). */
export function showLoadingPicture(artReady: boolean): boolean {
  return !artReady;
}

/** The whole leave, ms: the drive off, then the wipe (the budget minus this is the art's grace). */
export function leaveMs(): number {
  return BUS_LEAVE_MS + WIPE_MS;
}
