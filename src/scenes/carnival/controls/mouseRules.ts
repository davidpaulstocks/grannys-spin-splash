/** Pure rules of the point-and-click scheme: where the landing ring may stand, and when a held button throws again. */

import type { AimEntry } from './aimRules';
import { gapTo } from './aimRules';
import { onGoldThing } from '../duel/goldLive';
import { CTL } from './controls.data';
import { rapidHold } from '../rapidfire/rapidFeel';
import type { Pt } from './slingRules';
import { FREEAIM } from '../freeaim/freeaim.data';
import { drawnToward, freeAimOn, pullWeight } from '../freeaim/freeaimRules';

/** A press this close to the blaster (px) goes straight to the sling; a press anywhere else becomes one once dragged (`dragRules.ts`). */
export const SLING_ZONE_PX = 130;
/**
 * Held button (a still hold or a sweep): a throw each time the pouch has refilled (the reload, 450 ms
 * for most launchers), and never two closer than this, ms (desk2: it was a flat 520 ms, slower than the reload).
 */
export const HOLD_THROW_MS = 300;
/** The ring is not shown for a cursor this near (or below) the blaster's height, px above the muzzle. */
export const MIN_RISE_PX = 70;

/** Whether a press at `p` begins a drag-back from the blaster at `muzzle` (the sling takes it). */
export function inSlingZone(p: Pt, muzzle: Pt): boolean {
  return p.y > muzzle.y - 40 && Math.hypot(p.x - muzzle.x, p.y - muzzle.y) <= SLING_ZONE_PX;
}

/** Whether a cursor aims at the stage (clearly above the blaster) so the landing ring shows. */
export function aimsAtStage(p: Pt, muzzle: Pt): boolean {
  return muzzle.y - p.y >= MIN_RISE_PX || onGoldThing(p);
}

/** The throw's power (0..1) for a landing `dist` px away when the stage's reach is `reach` px. */
export function powerForDist(dist: number, reach: number): number {
  return Math.max(0, Math.min(1, dist / Math.max(1, reach)));
}

/** Whether a held button may throw again at `now`, the last throw at `last`, with the pouch `ready` (refilled). */
export function holdDue(now: number, last: number, ready = true): boolean {
  return ready && now - last >= rapidHold(HOLD_THROW_MS);
}

/**
 * Whether a mouse press throws on the way down instead of on release: only when the cursor already
 * wears lock-on brackets (a creature, a prize, the boss's weak point), where the press can only mean
 * "throw at that". A press on empty sky still waits to see if it is a click, a sweep or a drag-back.
 */
export function throwsOnPress(locked: boolean, wasTouch: boolean): boolean {
  return locked && !wasTouch;
}

/** The bomb size for a click-throw of `power`. */
export function clickSize(power: number): number {
  return CTL.sizeMin + (CTL.sizeMax - CTL.sizeMin) * power;
}

/**
 * Whether the sling owns a press from its start in the mouse scheme: a finger always, a mouse in the zone (a mouse press
 * elsewhere is read on movement by `PressSplit` and handed over once dragged).
 * The sling is built before the scheme's own listeners, so it must decide for itself and not rely on the claim.
 */
export function pressBeginsSling(wasTouch: boolean, p: Pt, muzzle: Pt): boolean {
  return wasTouch || (inSlingZone(p, muzzle) && !onGoldThing(p));
}

/**
 * The mouse's magnet, px past a target's body (the shared landing snap is `CTL.snapPadPx`, 28): a cursor
 * this near a creature, a prize or the boss's weak point aims at it (where it will be when the bomb
 * arrives), so a hand on a trackpad need not be exact on small, fast creatures at 1280x720.
 */
export const MOUSE_MAGNET_PX = 60;
/** The target already locked keeps the magnet this much further out (no flicker between two). */
export const MOUSE_MAGNET_KEEP_PX = 24;

/**
 * Where a mouse at `at` aims: the led spot of the nearest target within the magnet (a prize first, as the
 * shared snap does), else the cursor itself. A fixture (a prop, the Gong) is taken only with the cursor on
 * it, as the shared rules keep them.
 */
export function mouseMagnet(
  at: Pt,
  entries: readonly AimEntry[],
  keepId?: number,
  padPx = MOUSE_MAGNET_PX,
): Pt {
  if (freeAimOn()) return softMagnet(at, entries, keepId);
  let best: AimEntry | null = null;
  let bestScore = Infinity;
  for (const e of entries) {
    const gap = gapTo(e, at.x, at.y);
    const reach = e.t.fixed ? 0 : padPx + (e.id === keepId ? MOUSE_MAGNET_KEEP_PX : 0);
    if (gap > reach) continue;
    // A prize under the cursor beats a creature beside it.
    const score = gap - (e.t.prize ? 1000 : 0);
    if (score < bestScore) {
      bestScore = score;
      best = e;
    }
  }
  return best ? { x: best.t.x, y: best.t.y } : at;
}

/**
 * Free aim: the cursor is drawn toward the creature it is nearest by a smooth weight (small capture, fading, never full), so
 * the landing always follows the hand. A cursor on a mover's seen body also takes its lead (where the bomb will meet it), in
 * step with how engaged it is; a cursor already nearer the led spot is simply drawn toward that.
 */
function softMagnet(at: Pt, entries: readonly AimEntry[], keepId?: number): Pt {
  const shape = FREEAIM.mouse.point;
  let best: AimEntry | null = null;
  let bestW = 0;
  for (const e of entries) {
    if (e.t.fixed) continue;
    const w = pullWeight(gapTo(e, at.x, at.y), shape, e.id === keepId);
    // A prize under the cursor beats a creature beside it.
    const score = w + (e.t.prize ? 1 : 0);
    if (w > 0 && score > bestW) {
      bestW = score;
      best = e;
    }
  }
  if (!best) return at;
  const w = pullWeight(gapTo(best, at.x, at.y), shape, best.id === keepId);
  const led = best.t;
  const seen = best.seen ?? led;
  const ahead = Math.hypot(at.x - led.x, at.y - led.y) <= Math.hypot(at.x - seen.x, at.y - seen.y);
  const drawn = drawnToward(at, ahead ? led : seen, w);
  const lead = ahead ? 0 : w / shape.wmax;
  return { x: drawn.x + (led.x - seen.x) * lead, y: drawn.y + (led.y - seen.y) * lead };
}
