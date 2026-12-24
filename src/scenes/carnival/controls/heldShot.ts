/**
 * A two-part rig's shot (a trebuchet) waits in the cup after the release until the arm has swung back
 * to its rest pose (`armRestMs`, rig/armSwingRules.ts; the strategy: a trebuchet's shot leaves after
 * the release, at the top of the swing), riding the cup as the arm whips, then flies from there to the
 * point aimed at: the aim and its landing point are worked out at the release as for every shot, only
 * the start moves. A shot held from an earlier release is set off at once when the next one is fired,
 * so a quick second shot never loses or doubles the first. Every other launcher's shot flies at once.
 */

import type { Bolt } from './fire.types';

/** A point on screen. */
interface Pt {
  readonly x: number;
  readonly y: number;
}

/** Holds bolt `b` in the cup for `holdMs` from `now` (it shows as the seated shot); false: it flies at once. */
export function holdBolt(
  b: Bolt,
  now: number,
  holdMs: number,
  aim: { x: number; y: number; off: number },
): boolean {
  b.held = undefined;
  if (!(holdMs > 0) || !b.seated) return false;
  b.held = { at: now, until: now + holdMs, ...aim };
  return true;
}

/** Sets a held bolt off from the cup at `m`: toward the same aim, as far again as the shot planned (plus `overshoot` unless exact). */
export function startHeld(b: Bolt, m: Pt, overshoot: number): void {
  const h = b.held;
  b.held = undefined;
  if (!h) return;
  b.x = b.prevX = m.x;
  b.y = b.prevY = m.y;
  b.angle = Math.atan2(h.y - m.y, h.x - m.x) + h.off;
  b.left = Math.hypot(h.x - m.x, h.y - m.y) + (b.exact ? 0 : overshoot);
}

/** One frame of a held bolt: true while it still waits (its picture sits in the cup at `m`), false once it has been set off. */
export function stepHeld(b: Bolt, now: number, m: Pt, overshoot: number): boolean {
  const h = b.held;
  if (!h) return false;
  if (now < h.until) {
    const s = b.seated;
    if (s)
      b.img
        .setTexture(s.key)
        .setDisplaySize(s.w, s.h)
        .setRotation(s.rotation)
        .setPosition(m.x, m.y)
        .clearTint()
        .setAlpha(1)
        .setVisible(true);
    return true;
  }
  startHeld(b, m, overshoot);
  return false;
}

/**
 * Each frame, after the rig has moved (the scene's post-update, so the shot is where the cup is now,
 * not where it was a frame ago): every held bolt sits in the cup at `m`, or is set off from there once
 * its time has come, calling `launched` for each set off.
 */
export function stepHeldShots(
  bolts: readonly Bolt[],
  now: number,
  m: Pt,
  overshoot: number,
  launched: (b: Bolt) => void,
): void {
  for (const b of bolts) if (b.alive && b.held && !stepHeld(b, now, m, overshoot)) launched(b);
}

/** Sets off at once every bolt held from a release before `now` (a new shot is being fired), calling `launched` for each. */
export function flushHeld(
  bolts: readonly Bolt[],
  now: number,
  m: Pt,
  overshoot: number,
  launched: (b: Bolt) => void,
): void {
  for (const b of bolts) {
    if (!b.alive || !b.held || b.held.at >= now) continue;
    startHeld(b, m, overshoot);
    launched(b);
  }
}
