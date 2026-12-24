/** The lent launcher's rules, pure (unit-tested in `tests/unit/lendRules.test.ts`; numbers in `lend.data.ts`). */

import { LEND } from './lend.data';

/** What the scene looks like to the lend, one frame. */
export interface LendScene {
  /** The package's switch. */
  readonly on: boolean;
  /** The world's number (1-based, journey order). */
  readonly world: number;
  /** A launcher has already been lent this session (from the boss; the chest's visit is apart). */
  readonly lentThisSession: boolean;
  /** This is the first boss this scene has met (not a retry, not a second boss). */
  readonly firstBoss: boolean;
  /** The boss's intro or fight is on (not his defeat, rescue or leaving). */
  readonly bossFighting: boolean;
  /** How long the boss has been on the stage, ms (from his appearance). */
  readonly bossAgeMs: number;
  /** The cold open holds the stage. */
  readonly coldOpen: boolean;
  /** A card (the results, a knock-out) is up. */
  readonly card: boolean;
}

/** Whether the launcher is lent now: world 1's first boss has just landed, once a session, never over an opening or a card. */
export function lendDue(s: LendScene): boolean {
  return (
    s.on &&
    s.world === LEND.world &&
    !s.lentThisSession &&
    s.firstBoss &&
    s.bossFighting &&
    s.bossAgeMs >= LEND.landAfterMs &&
    !s.coldOpen &&
    !s.card
  );
}

/** Ms of the loan left `nowMs` after it began at `startMs` (never below 0). */
export function lendLeft(startMs: number, nowMs: number, ms: number = LEND.ms): number {
  return Math.max(0, ms - Math.max(0, nowMs - startMs));
}

/** Pips still lit on the ring with `leftMs` of the loan left (one a second, the last goes out at 0). */
export function pipsLit(leftMs: number, pips: number, ms: number = LEND.ms): number {
  if (!(leftMs > 0)) return 0;
  return Math.min(pips, Math.ceil((leftMs / ms) * pips));
}

/**
 * What a hit of `dmg` (already through the rubber band) does while the launcher is lent, against a boss of
 * `maxHp`: `damageScale` times as much, and at least `maxHp / hitsToBeat` when `floorOk`. A hit that did
 * nothing (a lob his guard tinked) stays nothing.
 */
export function lentDamage(dmg: number, maxHp: number, floorOk: boolean): number {
  if (!(dmg > 0)) return 0;
  const scaled = dmg * LEND.damageScale;
  return floorOk ? Math.max(scaled, maxHp / LEND.hitsToBeat) : scaled;
}

/** Whether a hit at `ageMs` may take the lend's floor when the last one that did was at `lastMs`. */
export function lendFloorDue(ageMs: number, lastMs: number): boolean {
  return ageMs - lastMs >= LEND.floorOnceMs || ageMs < lastMs;
}

/**
 * Where the silhouette waits: sideways beyond the bar's start, on its line; upright (where the corner cage
 * stands left of the bar) under the next launcher's ring, below the money row (`belowPx`).
 */
export function silhouettePoint(
  l: {
    readonly barLeft: number;
    readonly barY: number;
    readonly ringX: number;
    readonly ringY: number;
    readonly ringR: number;
  },
  gapPx: number,
  sizeShare: number,
  portrait = false,
  belowPx = 0,
): { x: number; y: number; size: number } {
  const size = l.ringR * sizeShare;
  if (portrait)
    return { x: l.ringX - size * 0.25, y: l.ringY + l.ringR + belowPx + size / 2, size };
  return { x: l.barLeft - gapPx - size / 2, y: l.barY, size };
}
