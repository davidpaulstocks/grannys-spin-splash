/** The lean HUD's pure rules (unit-tested): the deal, the strip's window and who the aim cue points at. */

import { AIM_CUE, HUD_LEAN_SHARE } from './hudLean.data';

export type HudArm = 'lean' | 'full';

export function dealHud(rng: () => number): HudArm {
  return rng() < HUD_LEAN_SHARE ? 'lean' : 'full';
}

/** The session's arm: the kill switch first, then a forced link, else the deal. */
export function resolveHudArm(
  killSwitch: boolean,
  forced: string | undefined,
  deal: () => HudArm,
): HudArm {
  if (!killSwitch) return 'full';
  if (forced === 'lean' || forced === 'full') return forced;
  return deal();
}

/** What the aim cue asks before it shows. */
export interface CueFacts {
  /** Ms of play since the last throw (or since the wave could first be played). */
  readonly idleMs: number;
  /** A wave is running and the player may throw. */
  readonly playing: boolean;
  /** Something else is already telling the player what to do, or a throw is being pulled. */
  readonly busy: boolean;
}

export function cueDue(f: CueFacts): boolean {
  return f.playing && !f.busy && f.idleMs >= AIM_CUE.idleMs;
}

/** A creature as the cue sees it. */
export interface CueTarget {
  readonly x: number;
  readonly y: number;
  /** Hits it still needs. */
  readonly need: number;
}

export interface CueBox {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** Whether (`x`, `y`) is well inside `b`. */
export function inside(b: CueBox, x: number, y: number, inset = AIM_CUE.insetPx): boolean {
  return x >= b.left + inset && x <= b.right - inset && y >= b.top + inset && y <= b.bottom;
}

/** The easiest creature to splash from the launcher at `from`: near, and few hits; null when none is well inside. */
export function easiest<T extends CueTarget>(
  list: readonly T[],
  from: { readonly x: number; readonly y: number },
  box: CueBox,
): T | null {
  let best: T | null = null;
  let cost = Infinity;
  for (const t of list) {
    if (!inside(box, t.x, t.y)) continue;
    const c = Math.hypot(t.x - from.x, t.y - from.y) + Math.max(0, t.need - 1) * AIM_CUE.perHitPx;
    if (c < cost) {
      cost = c;
      best = t;
    }
  }
  return best;
}
