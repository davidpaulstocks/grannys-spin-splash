/** The carnival's pure rules: the chain of hits, gold, thefts, penalties and how big the band is. */

import { CALM_WAVES } from './calm/calm.data';
import { pick } from './calm/calmRules';
import {
  BADDIE_BONUS,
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

/** How long a chain waits for its next hit. */
const windowMs = (): number => pick(COMBO_WINDOW_MS, CALM_WAVES.comboMs);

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
    if (this.chain > 0 && nowMs - this._last > windowMs()) {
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
    return Math.max(0, 1 - (nowMs - this._last) / windowMs());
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
  return Math.max(
    1,
    Math.round(base * bonus * goldMultiplier(chain) * qualityScale * pick(1, CALM_WAVES.gold)),
  );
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
