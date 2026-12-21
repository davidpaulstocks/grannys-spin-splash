/**
 * row/'s pure rules (unit-tested): who stands in the collected band and where each figure and the
 * "next" bubble stand on every screen shape. Sideways the row runs along the ground line to the
 * right of the rig, the bubble at the far right; upright the rig is wide, so the row is the strip
 * to its right and the bubble stands on the row's far end.
 */

import { rescuedOrder } from '../../show/row/rescuedRules';
import { BEAT_FALLBACK_MS, BOB_PX, BUBBLE, FIGURE, GROUND_GAP, RIG_REST } from './row.data';

/** The screen as the layout needs it. */
export interface RowView {
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
  readonly height: number;
  readonly centreX: number;
  readonly portrait: boolean;
}

/** Where the figures and the bubble stand. */
export interface RowPlan {
  /** Each shown figure's feet (x is its middle), nearest the rig first. */
  readonly slots: readonly { readonly x: number; readonly y: number }[];
  readonly figureHeight: number;
  /** The bubble's middle, or null when there is no room for it. */
  readonly bubble: { readonly x: number; readonly y: number } | null;
}

/** The ground line the figures stand on. */
export function groundY(v: RowView): number {
  return v.bottom - (v.portrait ? GROUND_GAP.upright : GROUND_GAP.sideways);
}

/** The freed leaders of other places, newest (furthest along the journey) first. */
export function collectedOrder(
  journey: readonly string[],
  currentId: string,
  isDone: (id: string) => boolean,
): readonly string[] {
  return rescuedOrder(journey, currentId, isDone);
}

/** How many figures to show: all of them up to the cap. */
export function shownCount(collected: number, lowPower: boolean): number {
  return Math.min(collected, lowPower ? FIGURE.capLowPower : FIGURE.cap);
}

/** The rig's half width at rest on this view, px. */
export function rigRestHalf(v: RowView): number {
  const share = v.portrait ? RIG_REST.heightShareUpright : RIG_REST.heightShare;
  const widen = v.portrait ? RIG_REST.widenUpright : 1;
  return (v.height * share * RIG_REST.aspect * widen) / 2;
}

/** The plan for `count` collected leaders (`hasNext`: the next place's bubble is wanted). */
export function planRow(v: RowView, count: number, hasNext: boolean, lowPower: boolean): RowPlan {
  const figureHeight = v.portrait ? FIGURE.heightUpright : FIGURE.heightSideways;
  const spacing = v.portrait ? FIGURE.spacingUpright : FIGURE.spacingSideways;
  const y = groundY(v);
  const radius = BUBBLE.diameter / 2;
  const bubbleX = v.right - BUBBLE.edgeGap - radius;
  const first = v.centreX + rigRestHalf(v) + FIGURE.rigGap + spacing / 2;
  // Sideways the bubble takes the far end of the ground line; upright it stands above the row's end.
  const limit =
    !v.portrait && hasNext
      ? bubbleX - radius - BUBBLE.gap
      : v.right - FIGURE.edgeGap - figureHeight / 2;
  const room = Math.max(0, Math.floor((limit - first) / spacing) + 1);
  const n = Math.min(shownCount(count, lowPower), room);
  const slots = Array.from({ length: n }, (_, i) => ({ x: first + i * spacing, y }));
  const bubble = !hasNext
    ? null
    : v.portrait
      ? { x: bubbleX, y: y - figureHeight - BUBBLE.gap - radius }
      : { x: bubbleX, y: y - radius };
  return { slots, figureHeight, bubble };
}

/** The beat's phase (0 to 1): the music's when it runs (`heard` above 0), else a steady fallback. */
export function beatPhaseOf(heard: number, timeMs: number): number {
  if (heard > 0) return heard;
  return (((timeMs % BEAT_FALLBACK_MS) + BEAT_FALLBACK_MS) % BEAT_FALLBACK_MS) / BEAT_FALLBACK_MS;
}

/** How high a figure is lifted at a point of the beat (0 to 1): a bounce that lands on the beat. */
export function bobLift(phase: number): number {
  const p = ((phase % 1) + 1) % 1;
  return BOB_PX * Math.abs(Math.cos(p * Math.PI));
}
