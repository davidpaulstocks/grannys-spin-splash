/** What the boss shows of a hit, as pure rules (unit-tested): where a bomb comes down on him, the stamp, the recoil, the shard's way, a piece's tumble and the last blow's holds. */

import type { FeelTier } from '../../../systems/feelTier';
import { closestOnSegment } from '../bossRules';
import { HITFEEL } from '../hitfeel/hitfeel.data';
import { LAST_BLOW, PAST_PX, PIECE, RECOIL, SHARD, STAMP } from './bossread.data';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

const unit = (v: number): number => Math.max(0, Math.min(1, v));

/** Where a bomb at `from` going `angle` with `left` px to go is counted on a boss whose weak point is `weak`, and how far along its way that is. */
export function countedPoint(
  from: Pt,
  angle: number,
  left: number,
  weak: Pt,
): Pt & { along: number } {
  const far = left + PAST_PX;
  const cx = Math.cos(angle);
  const cy = Math.sin(angle);
  const c = closestOnSegment(from.x, from.y, from.x + cx * far, from.y + cy * far, weak.x, weak.y);
  return { x: c.x, y: c.y, along: (c.x - from.x) * cx + (c.y - from.y) * cy };
}

/** It has reached him but not yet the point that counts: it flies on, unless its way ends with this step. */
export const fliesOn = (along: number, step: number, left: number): boolean =>
  along > step && left - step > 0.5;

/** The punch of a blow on him. */
export type BossBlow = 'bossBody' | 'bossWeak' | 'bossHeart' | 'bossBig' | 'bossLast';
export function blowOf(weak: boolean, hearts: number, last: boolean, big = false): BossBlow {
  if (last) return 'bossLast';
  if (big) return 'bossBig';
  if (hearts > 0) return 'bossHeart';
  return weak ? 'bossWeak' : 'bossBody';
}

/** The stamp's width for a hit that took `share` of his health. */
export const stampPx = (share: number): number =>
  STAMP.px + (STAMP.bigPx - STAMP.px) * unit(share / STAMP.fullShare);

/** The stamp `ms` after the hit: its size against its own, and how solid; null once gone. It is there, large, on the frame of contact. */
export function stampPose(ms: number): { scale: number; alpha: number } | null {
  if (ms < STAMP.popMs) return { scale: 1.2 - 0.2 * unit(ms / STAMP.popMs), alpha: 1 };
  const k = (ms - STAMP.popMs - STAMP.holdMs) / STAMP.goneMs;
  if (k <= 0) return { scale: 1, alpha: 1 };
  return k >= 1 ? null : { scale: 1 - 0.5 * k, alpha: 1 - k * k };
}

/** How far knocked back he is, 0 to 1, `ms` after he is let go. */
export function recoilAt(ms: number): number {
  if (ms <= 0 || ms >= RECOIL.ms) return 0;
  if (ms < RECOIL.outMs) return Math.sin((ms / RECOIL.outMs) * (Math.PI / 2));
  const k = (ms - RECOIL.outMs) / (RECOIL.ms - RECOIL.outMs);
  return (1 - k) * (1 - k);
}

/** The shard at `k` (0 to 1) of its way: it leaves slowly and arrives fast, a little bowed. */
export function shardAt(from: Pt, to: Pt, k: number): Pt {
  const q = unit(k) ** 1.6;
  const off = Math.sin(q * Math.PI) * SHARD.bow;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return { x: from.x + dx * q - dy * off, y: from.y + dy * q + dx * off };
}

/** A piece at `k` (0 to 1) of its tumble from `from`, thrown to `side`, out past `bottom`. */
export function pieceAt(
  from: Pt,
  side: number,
  bottom: number,
  k: number,
): Pt & { px: number; turn: number; alpha: number } {
  const q = unit(k);
  const drop = bottom + PIECE.nearPx / 2 - from.y;
  return {
    x: from.x + side * PIECE.sidePx * q,
    y: from.y - PIECE.risePx * 4 * q * (1 - q) + drop * q * q * q,
    px: PIECE.px + (PIECE.nearPx - PIECE.px) * q * q,
    turn: side * PIECE.turns * Math.PI * 2 * q,
    alpha: q < PIECE.fadeFrom ? 1 : 1 - (q - PIECE.fadeFrom) / (1 - PIECE.fadeFrom),
  };
}

/** The last blow's hold and slow motion for this feel; frames too long to hold for are never held. */
export function lastBlowFor(feel: FeelTier, frameMs: number): { holdMs: number; slowMs: number } {
  if (feel === 'min') return { holdMs: 0, slowMs: 0 };
  return {
    holdMs: frameMs >= HITFEEL.slowFrameMs ? 0 : LAST_BLOW.holdMs,
    slowMs: LAST_BLOW.slowMs,
  };
}

/** A square this wide about `at` covers a view of `w` by `h` from (`left`, `top`). */
export function coverPx(at: Pt, left: number, top: number, w: number, h: number): number {
  const x = Math.max(at.x - left, left + w - at.x);
  const y = Math.max(at.y - top, top + h - at.y);
  return 2 * Math.max(x, y);
}
