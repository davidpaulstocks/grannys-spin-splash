/**
 * Auto-fire for a mouse (factor `autofire`, docs/CARNIVAL_CONTROLS.md), as pure rules: the launcher
 * throws by itself at a steady beat while the gold brackets sit on something the cursor is on, never
 * at empty space, never before the mouse has moved over the game, never while a card, a taunt, the
 * cold open or the win holds the game. A click still throws at once, at most one every
 * `CLICK_MIN_GAP_MS`. Touch never gets it: the sling is untouched.
 */

import type { AimEntry } from './aimRules';
import { gapTo } from './aimRules';
import type { LauncherId, LauncherSpec } from '../launchers/launcher.types';
import { rapidCadence } from '../rapidfire/rapidFeel';

/** The plain beat, ms between automatic throws (about 2.5 a second: slower than a keen clicker). */
export const AUTO_CADENCE_MS = 400;

/**
 * The beat by launcher: quick ones keep a quick rhythm, heavy ones (a long draw, a big splash) a slow
 * one, and a rapid launcher's volley of small bombs counts as one throw.
 */
export const AUTO_CADENCE_BY_LAUNCHER: Readonly<Record<LauncherId, number>> = {
  bomb: AUTO_CADENCE_MS,
  bouncer: 420,
  piercer: 360,
  triple: 460,
  puddle: 480,
  rapid: 600,
  wide: 560,
  lobber: 650,
  // The four of the `pay` arm: a volley's row counts as one throw, the mega is the slowest.
  volley: 600,
  cluster: 560,
  roller: 520,
  mega: 700,
  // Phase 2: a seeker's darts count as one throw; a boomerang is thrown as quickly as a mega.
  seeker: 520,
  geyser: 600,
  sticky: 560,
  boomerang: 700,
  // The last launcher's volley of small clusters, as heavy as a mega.
  macaron: 700,
  // Phase 3: a wave and a vortex are the heaviest.
  rain: 600,
  pinball: 520,
  wave: 700,
  bola: 520,
  freeze: 600,
  vortex: 700,
};

/** A volley (rapid, twin bombs) must be over this long before the next automatic one begins, ms. */
export const AUTO_VOLLEY_TAIL_MS = 220;

/** A click throws at once, but never sooner than this after the last throw (no double spend). */
export const CLICK_MIN_GAP_MS = 120;

/** The automatic draw: the launcher is pulled back over this long before each throw, ms, to this share of a full pull. */
export const AUTO_PULL_MS = 170;
export const AUTO_PULL_PEAK = 0.7;
/** A draw that loses its target lets go by this share a frame (no dry lunge). */
export const AUTO_PULL_LET = 0.6;
/** Below this share a let-go draw is handed back to the sling. */
export const AUTO_PULL_REST = 0.03;

/** How far outside a creature's (or prize's, or the lit cage's) hit circle the cursor may be and still throw by itself, px. */
export const AUTO_REACH_PAD_PX = 50;

/**
 * The automatic beat for a launcher, ms: its own rhythm (quicker by its reload multiple, the `pay`
 * arm's ladder floor), slow enough for its whole volley to land.
 */
export function autoCadenceMs(
  spec: Pick<LauncherSpec, 'id' | 'burst' | 'burstGapMs' | 'reloadMul'>,
): number {
  const own = (AUTO_CADENCE_BY_LAUNCHER[spec.id] ?? AUTO_CADENCE_MS) * (spec.reloadMul ?? 1);
  const volley = Math.max(0, spec.burst - 1) * spec.burstGapMs;
  return rapidCadence(Math.max(own, volley > 0 ? volley + AUTO_VOLLEY_TAIL_MS : 0));
}

/** Everything that may hold the automatic throw back this frame. */
export interface AutoGate {
  /** The factor is on. */
  readonly on: boolean;
  /** The pointer is a mouse or trackpad (never a finger). */
  readonly mouse: boolean;
  /** The mouse has moved over the game since the scene began. */
  readonly moved: boolean;
  /** The pointer is over the canvas. */
  readonly over: boolean;
  /** The round is being played (not the results, the freed wrap-up or the win moment). */
  readonly playing: boolean;
  /** A knock-out card or the villain's gloat holds the game. */
  readonly held: boolean;
  /** The cold open's villain holds the stage. */
  readonly coldOpen: boolean;
  /** The tab is hidden. */
  readonly hidden: boolean;
  /** A drag-back from the blaster is under way (the sling owns the throw). */
  readonly dragging: boolean;
}

/** Whether nothing holds the automatic throw back. */
export function autoAllowed(g: AutoGate): boolean {
  return (
    g.on &&
    g.mouse &&
    g.moved &&
    g.over &&
    g.playing &&
    !g.held &&
    !g.coldOpen &&
    !g.hidden &&
    !g.dragging
  );
}

/**
 * Whether the cursor itself is on the locked thing, so a throw is never sent at the sky behind a
 * creature: the boss only on its weak point (its bracket body), anything else within its hit circle
 * and `AUTO_REACH_PAD_PX`. Nothing locked: never.
 */
export function cursorOnLock(cursor: { x: number; y: number }, lock: AimEntry | null): boolean {
  if (!lock) return false;
  if (lock.t.boss) {
    const reach = lock.t.body ?? lock.t.r;
    return Math.hypot(cursor.x - lock.t.x, cursor.y - lock.t.y) <= reach;
  }
  return gapTo(lock, cursor.x, cursor.y) <= AUTO_REACH_PAD_PX;
}

/** Whether the next automatic throw is due at `now`, the last throw (by hand or by itself) at `last`. */
export function autoDue(now: number, last: number, cadenceMs: number): boolean {
  return now - last >= cadenceMs;
}

/** Whether a click at `now` may throw (the minimum gap since the last throw has passed). */
export function clickAllowed(now: number, last: number): boolean {
  return now - last >= CLICK_MIN_GAP_MS;
}

/** How far the automatic draw is pulled back at `now` (0 until its last `AUTO_PULL_MS` before the throw, then rising to the peak). */
export function autoPullShare(now: number, last: number, cadenceMs: number): number {
  const window = Math.min(AUTO_PULL_MS, cadenceMs * 0.5);
  const into = now - last - (cadenceMs - window);
  if (into <= 0) return 0;
  return AUTO_PULL_PEAK * Math.min(1, into / window);
}
