/** The carnival's pure rules: the chain of hits, gold, thefts, penalties and how big the band is. */

import {
  BADDIE_BONUS,
  BAND_FALL_PER_S,
  BAND_HITS_PER_SEAT,
  BAND_RISE_PER_HIT,
  BAND_SEATS,
  COMBO_MULT_EVERY,
  COMBO_MULT_MAX,
  COMBO_MULT_STEP,
  COMBO_WINDOW_MS,
  COMBO_WORDS,
  LANDSCAPE_PAY,
  THIEF_MIN_STEAL,
  THIEF_SHARE,
} from './carnival.data';
import type { TargetKind } from './targets.data';

/** Every payment is scaled by how the screen is held, so the same play earns the same coins sideways and upright (the sideways field is wide and fast: see `LANDSCAPE_PAY`). */
export function payOrientation(portrait: boolean): number {
  return portrait ? 1 : LANDSCAPE_PAY;
}

/** Gold multiplier of a chain: 1, then +0.5 every five hits, up to 4. */
export function goldMultiplier(chain: number): number {
  return Math.min(COMBO_MULT_MAX, 1 + Math.floor(chain / COMBO_MULT_EVERY) * COMBO_MULT_STEP);
}

/** The word shouted when a chain reaches exactly `chain`, or null. */
export function chainWord(chain: number): string | null {
  return COMBO_WORDS.find((w) => w.at === chain)?.word ?? null;
}

/** The chain of hits: grows with each hit; a pause only halves it (a miss is never harsh), and no hit ever breaks it. */
export class Combo {
  chain = 0;
  private _last = -Infinity;

  /** A hit at `nowMs`; returns the chain length after it. */
  hit(nowMs: number): number {
    this.tick(nowMs);
    this._last = nowMs;
    this.chain++;
    return this.chain;
  }

  /** Eases a stale chain down by half (once per quiet window); returns true on the frame it eases. */
  tick(nowMs: number): boolean {
    if (this.chain > 0 && nowMs - this._last > COMBO_WINDOW_MS) {
      this.chain = Math.floor(this.chain / 2);
      this._last = nowMs;
      return true;
    }
    return false;
  }

  /** Nothing can be shot for `dtMs` (a beat between waves, the boss's entrance): the quiet clock waits, so the game's own pause never costs the chain. */
  hold(dtMs: number): void {
    if (this.chain > 0 && dtMs > 0) this._last += dtMs;
  }

  /** 1 just after a hit, falling to 0 as the window closes. */
  fill(nowMs: number): number {
    if (this.chain === 0) return 0;
    return Math.max(0, 1 - (nowMs - this._last) / COMBO_WINDOW_MS);
  }
}

/** Gold for popping a target: base, times the chain's multiplier, quality and the baddie bonus; rounded. */
export function goldFor(
  base: number,
  kind: TargetKind,
  chain: number,
  qualityScale: number,
): number {
  const bonus = kind === 'baddie' || kind === 'thief' || kind === 'blocker' ? BADDIE_BONUS : 1;
  return Math.max(1, Math.round(base * bonus * goldMultiplier(chain) * qualityScale));
}

/** What a thief takes from a counter holding `gold`: a share, at least the floor, never more than there is. */
export function stealAmount(gold: number): number {
  if (gold <= 0) return 0;
  return Math.min(gold, Math.max(THIEF_MIN_STEAL, Math.round(gold * THIEF_SHARE)));
}

/** What a boss's missile costs when it lands: a share of the counter with a floor, never more than there is. */
export function missilePenalty(gold: number, share: number, floor: number): number {
  return Math.min(gold, Math.max(floor, Math.round(gold * share)));
}

/** The band's level, 0 to 1: rises on every hit, falls with time. */
export function bandLevel(level: number, hits: number, dtS: number): number {
  const risen = level + hits * (BAND_RISE_PER_HIT / (BAND_SEATS * BAND_HITS_PER_SEAT));
  return Math.min(1, Math.max(0, risen - BAND_FALL_PER_S * dtS * 0.25));
}

/** The charge of each of `seats` musicians at band `level`: they join one by one as the level rises. */
export function seatCharges(level: number, seats: number = BAND_SEATS): number[] {
  return Array.from({ length: seats }, (_, i) =>
    Math.min(1, Math.max(0, (level * seats - i) / 1.5)),
  );
}

/** The results word: always kind, a notch brighter for more gold. */
export function resultsWord(gold: number): string {
  return gold >= 4000 ? 'Amazing shooting!' : 'Nice shooting!';
}
