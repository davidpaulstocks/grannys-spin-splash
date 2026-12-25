/**
 * The chest package's pure rules (unit-tested in `tests/unit/chestRules.test.ts`): which places hold the
 * hand-over for the villain's chest, what each padlock tops the bank up to, the bar's cap before the fall,
 * what the fall still owes, and the opening's beats frame by frame. No Phaser.
 */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { isHandover } from '../shop/handover';
import { CHEST_CAP, CHEST_ON, CHEST_PLACES, CHEST_SHARES, OPENING } from './chest.data';

/** The journey index of `placeId` (0 for the Garden), or -1 for a place off the journey (the finale). */
export function placeIndex(placeId: string): number {
  return MAP_PLACES.findIndex((p) => p.id === placeId);
}

/**
 * Whether the chest holds the hand-over of `next` in the world at journey index `world`: the switch on,
 * one of the first `CHEST_PLACES` places, and `next` one of the handed-over launchers (2 to 6). A
 * returning player saving for a later launcher in the Garden keeps the shop's own rule.
 */
export function chestHolds(world: number, next: string | null, on = CHEST_ON): boolean {
  return on && world >= 0 && world < CHEST_PLACES && isHandover(next);
}

/** `chestHolds` by place id. */
export function chestHoldsAt(placeId: string, next: string | null, on = CHEST_ON): boolean {
  return chestHolds(placeIndex(placeId), next, on);
}

/**
 * The gold padlock `lock` (0, 1 or 2) pays in a chest place: at least its milestone, and enough to lift
 * the bank to its share of `price` (one third, two thirds). The third padlock (the cage's climax, after the
 * launcher is won) pays its milestone only. Never negative.
 */
export function chestPadlockGold(
  lock: number,
  gold: number,
  price: number,
  milestone: number,
): number {
  const share = CHEST_SHARES[lock];
  const m = Math.max(0, Math.round(milestone));
  if (share === undefined || !(price > 0)) return m;
  return Math.max(m, Math.ceil(share * price - Math.max(0, gold)));
}

/**
 * The bar's share in a chest place before the fall, by stage: `locks` padlocks broken (0, 1, 2) set its
 * floor (0, one third, two thirds) and the gold earned since the last one fills the stage's own third,
 * never quite to the next floor, never past `CHEST_CAP`. So the bar reads "two pips, then him" whatever
 * the player's own gold: it fills only at the fall (`opening`: 1).
 */
export function chestStageShare(
  locks: number,
  sinceLockGold: number,
  price: number,
  opening = false,
): number {
  if (opening) return 1;
  const floor = locks <= 0 ? 0 : (CHEST_SHARES[Math.min(locks, CHEST_SHARES.length) - 1] ?? 0);
  const top =
    locks >= CHEST_SHARES.length ? CHEST_CAP : (CHEST_SHARES[locks] ?? CHEST_CAP) - STAGE_GAP;
  const third = price > 0 ? price / 3 : 1;
  const k = Math.min(1, Math.max(0, sinceLockGold) / third);
  return Math.min(CHEST_CAP, floor + (top - floor) * k);
}

/** A stage never fills quite to the next padlock's floor (the jump at the padlock is what is seen). */
const STAGE_GAP = 0.06;

/** The bar's share drawn in a chest place before the fall: never more than `CHEST_CAP`. */
export function chestCapShare(share: number, holds: boolean): number {
  return holds ? Math.min(share, CHEST_CAP) : share;
}

/** What the villain's fall still owes toward `price` when the chest opens (the gold he spilled counted). */
export function fallOwed(gold: number, price: number): number {
  return Math.max(0, Math.ceil(price - Math.max(0, gold)));
}

export type OpeningPhase = 'snap' | 'shake' | 'burst' | 'held' | 'fly' | 'done';

/** One frame of the opening. */
export interface OpeningBeat {
  readonly phase: OpeningPhase;
  /** During a shake: which (0, 1, 2) and how far through it (0 to 1); else -1 and 0. */
  readonly shake: number;
  readonly k: number;
}

/** When the burst lands, ms after the snap. */
export const BURST_AT_MS = OPENING.snapMs + OPENING.shakes * OPENING.shakeMs;

/** When the launcher lands in her hands, ms after the snap (the burst, its hang and its flight). */
export const LAND_AT_MS = BURST_AT_MS + OPENING.flyAtMs + OPENING.flyMs;

/** The opening at `tMs` after the snap. */
export function openingBeat(tMs: number): OpeningBeat {
  if (tMs < OPENING.snapMs)
    return { phase: 'snap', shake: -1, k: Math.max(0, tMs) / OPENING.snapMs };
  if (tMs < BURST_AT_MS) {
    const into = tMs - OPENING.snapMs;
    const i = Math.min(OPENING.shakes - 1, Math.floor(into / OPENING.shakeMs));
    return { phase: 'shake', shake: i, k: (into - i * OPENING.shakeMs) / OPENING.shakeMs };
  }
  const after = tMs - BURST_AT_MS;
  if (after < OPENING.popMs) return { phase: 'burst', shake: -1, k: after / OPENING.popMs };
  if (after < OPENING.flyAtMs)
    return {
      phase: 'held',
      shake: -1,
      k: (after - OPENING.popMs) / (OPENING.flyAtMs - OPENING.popMs),
    };
  if (after < OPENING.flyAtMs + OPENING.flyMs)
    return { phase: 'fly', shake: -1, k: (after - OPENING.flyAtMs) / OPENING.flyMs };
  return { phase: 'done', shake: -1, k: 1 };
}

/**
 * The chest's sideways throw during shake `i` at `k` through it, px at a view `width` logical px wide: one
 * full wobble (there and back twice), its size the shake's (6, 10, 16 px at 414 wide), falling away.
 */
export function shakeOffset(i: number, k: number, width: number): number {
  const amp = (OPENING.shakePx[i] ?? 0) * Math.max(1, width / 414);
  if (i < 0 || !(k >= 0) || k >= 1) return 0;
  return amp * Math.sin(k * Math.PI * 4) * (1 - k * 0.6);
}

/** Where a press at `tMs` after the snap jumps the opening to (the burst), or `tMs` when it may not skip. */
export function skipOpening(tMs: number): number {
  return tMs >= OPENING.skipFromMs && tMs < BURST_AT_MS ? BURST_AT_MS : tMs;
}
