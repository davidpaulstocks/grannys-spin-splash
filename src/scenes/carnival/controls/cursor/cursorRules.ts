/**
 * Pure rules of the desktop aim cursor (owner, 2026-12-24: in a busy boss fight "it was quite hard to
 * see where his cursor was"): the depth it is drawn at (over every effect and overlay), which depths
 * count as clutter, how much clutter near the aim is dimmed, its state and its pulse. Unit-tested.
 */

/** The cursor is drawn over everything in the carnival scene (overlays reach 105), as an OS cursor would be. */
export const AIM_CURSOR_DEPTH = 1000;

/** Effects whose centre is this near the pointer, px, are dimmed during a boss fight. */
export const DIM_NEAR_PX = 90;
/** ...to this share of their own alpha. */
export const DIM_ALPHA = 0.4;
/** Floating words and stickers do not start this near the pointer (the stickers' own rule already holds it). */
export const WORD_CLEAR_PX = 120;

/**
 * Depth bands that hold effects only (never a target, a projectile, a health row, a catchable or the HUD),
 * as [from, to): shield sparks, the effect pool (drops, rings, coins), launcher payload effects, the
 * splash and impact effects, and the floating words, stickers and damage glow.
 */
export const CLUTTER_BANDS: readonly (readonly [number, number])[] = [
  [15, 16],
  [28, 34],
  [45.1, 49],
  [60, 63],
];

/** Whether something drawn at `depth` is an effect that may be dimmed near the aim. */
export function isClutterDepth(depth: number): boolean {
  return CLUTTER_BANDS.some(([a, b]) => depth >= a && depth < b);
}

/** The alpha factor for an effect `dist` px from the pointer: dimmed inside the radius during a boss fight, else 1. */
export function dimNearAim(dist: number, bossFight: boolean): number {
  return bossFight && dist < DIM_NEAR_PX ? DIM_ALPHA : 1;
}

export type CursorState = 'free' | 'locked' | 'weak';

/** The cursor's state: on the boss's weak point (snapped), inside lock-on brackets, or free. */
export function cursorState(onWeak: boolean, locked: boolean): CursorState {
  if (onWeak) return 'weak';
  return locked ? 'locked' : 'free';
}

/** A pointer this much beyond the weak point's radius still counts as on it. */
export const WEAK_PAD = 1.35;

/** Whether the pointer at (x, y) is on the weak point `w` (null when the boss is not open to it). */
export function onWeakPoint(
  x: number,
  y: number,
  w: { x: number; y: number; r: number } | null,
): boolean {
  return !!w && Math.hypot(x - w.x, y - w.y) <= w.r * WEAK_PAD;
}

/** Size by state: smaller inside brackets so they still frame it. */
export const STATE_SCALE: Readonly<Record<CursorState, number>> = { free: 1, locked: 0.82, weak: 1.05 };

/** The pulse: a slow breath, quicker and wider on the weak point. */
export function cursorPulse(ms: number, state: CursorState): number {
  const weak = state === 'weak';
  const hz = weak ? 3 : 1.4;
  const amp = weak ? 0.08 : 0.04;
  return STATE_SCALE[state] * (1 + amp * Math.sin((ms / 1000) * hz * Math.PI * 2));
}

/** The reload ring round the cursor is baked in this many steps (one picture each). */
export const RELOAD_STEPS = 8;

/**
 * Which reload-ring picture shows for a pouch `share` full (0 just thrown, 1 ready): 0..RELOAD_STEPS-1,
 * or -1 when the pouch is full and the ring is hidden. The eye is on the cursor, not on the launcher,
 * so the "not yet" lives there too (desk2 review: fast clicks went nowhere with no sign at the aim).
 */
export function reloadStep(share: number): number {
  if (share >= 1) return -1;
  return Math.max(0, Math.min(RELOAD_STEPS - 1, Math.floor(share * RELOAD_STEPS)));
}

/** A throw kicks the cursor: this much bigger, easing back over `PUNCH_MS`. */
export const PUNCH = 0.32;
export const PUNCH_MS = 150;

/** The cursor's scale factor `sinceMs` after a throw left (1 when long past). */
export function throwPunch(sinceMs: number): number {
  if (sinceMs < 0 || sinceMs >= PUNCH_MS) return 1;
  const t = 1 - sinceMs / PUNCH_MS;
  return 1 + PUNCH * t * t;
}

/** Whether the pouch emptied between two frames (a throw left): its share fell. */
export function threwBetween(before: number, now: number): boolean {
  return now < before - 0.05;
}
