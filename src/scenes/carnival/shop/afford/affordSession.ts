/**
 * The affordability memo and its clocks for the whole session (`affordCueRules.ts`): kept in the module,
 * not on a scene, so a world change or a retry (both restart the scene) starts nothing again, and not
 * in the save, so a new session always begins with what it holds counted as carried. The clock counts
 * the shop's frames (play), not wall time.
 */

import {
  FRESH_MEMO,
  affordCue,
  markOffered,
  mayOpenByItself,
  observeAfford,
  type AffordCue,
  type AffordMemo,
} from './affordCueRules';
import { buyCtaOn } from '../cta/ctaArm';
import { BUY } from '../shop.data';

let playMs = 0;
let boughtAt = Number.NEGATIVE_INFINITY;
let bigCueAt = Number.NEGATIVE_INFINITY;
let memo: AffordMemo = FRESH_MEMO;

export const affordSession = {
  /** One shop frame: the clock moves on and the next launcher is looked at. Returns ms of play since the last purchase. */
  frame(dtMs: number, id: string | null, affordable: boolean): number {
    playMs += Math.max(0, dtMs);
    memo = observeAfford(memo, id, affordable);
    return playMs - boughtAt;
  },
  get memo(): AffordMemo {
    return memo;
  },
  /** Ms of play since the last purchase (none this session: Infinity). */
  sinceBuy(): number {
    return playMs - boughtAt;
  },
  sinceBigCue(): number {
    return playMs - bigCueAt;
  },
  /** A purchase; one the player did not tap for (a full bar opening by itself) is a big cue too. */
  bought(tapped: boolean): void {
    boughtAt = playMs;
    if (!tapped) bigCueAt = playMs;
  },
  /** The card was shown for the next launcher; `big` when it popped with its chime. */
  offered(big: boolean): void {
    memo = markOffered(memo);
    if (big) bigCueAt = playMs;
  },
  /** The offer that may show now (`stageTaken`: something has the stage). */
  cue(stageTaken: boolean): AffordCue {
    return affordCue({
      memo,
      sinceBuyMs: playMs - boughtAt,
      sinceBigCueMs: playMs - bigCueAt,
      minGapMs: BUY.minGapMs,
      stageTaken,
    });
  },
  /** Whether a full bar may open by itself (`card`: the buy card is wired; its arm counts, as the card arrives with the late chunk). */
  auto(card: boolean): boolean {
    return mayOpenByItself({
      memo,
      sinceBuyMs: playMs - boughtAt,
      sinceBigCueMs: playMs - bigCueAt,
      minGapMs: BUY.minGapMs,
      card: card || buyCtaOn(),
    });
  },
  /** A fresh session (tests). */
  reset(): void {
    playMs = 0;
    boughtAt = Number.NEGATIVE_INFINITY;
    bigCueAt = Number.NEGATIVE_INFINITY;
    memo = FRESH_MEMO;
  },
};
