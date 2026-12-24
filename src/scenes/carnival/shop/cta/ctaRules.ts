/**
 * The big buy button's rules, pure (unit-tested in `tests/unit/buyCta.test.ts`): where the card stands,
 * whether a creature is behind it, and its brain, which decides each frame whether it shows, ducks, nudges
 * or is let go, and whether it holds the full bar from opening by itself.
 */

import { AFFORD_CUE } from '../afford/affordCueRules';
import { CTA } from './cta.data';

export interface CtaRect {
  /** Its centre, size and the scale of the baked card. */
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly scale: number;
}

/**
 * Under the HUD at the view's right edge, `belowHudPx` below its lowest box; shrunk (never under half
 * size) if it would reach within `aboveLinePx` of the play line, so it never enters the sling's band.
 */
export function ctaRect(
  v: { readonly right: number; readonly portrait: boolean },
  hudBottom: number,
  playLine: number,
): CtaRect {
  const k = v.portrait ? 'portrait' : 'landscape';
  const top = hudBottom + CTA.belowHudPx;
  const room = playLine - CTA.aboveLinePx - top;
  const fit = Math.max(0.5, Math.min(1, room / CTA.h[k]));
  const w = CTA.w[k] * fit;
  const h = CTA.h[k] * fit;
  return { x: v.right - CTA.sidePx - w / 2, y: top + h / 2, w, h, scale: w / CTA.bakeW };
}

/** Whether a circle at `c` of radius `radius` touches the card (a creature behind it). */
export function touchesCard(r: CtaRect, c: { x: number; y: number }, radius: number): boolean {
  const dx = Math.max(0, Math.abs(c.x - r.x) - r.w / 2);
  const dy = Math.max(0, Math.abs(c.y - r.y) - r.h / 2);
  return Math.hypot(dx, dy) < radius;
}

/** One frame's facts for the brain. */
export interface CtaFacts {
  /** The next launcher, when its price is in the purse (null: none, or not yet). */
  readonly id: string | null;
  /** The world being played (a launcher let go comes back in the next one). */
  readonly round: number;
  /** Something owns the stage (the cold open, the unlock moment, a knock-out, the villain's fall, the cage's finale, the shop stepped aside): hidden. */
  readonly hard: boolean;
  /** A warning or a sticker: it ducks (shown faint, not pressable) and does not appear. */
  readonly duck: boolean;
  readonly dtMs: number;
  /**
   * A calm offer (`shop/afford/`: a launcher carried in, or a big cue had too recently): it never nudges
   * and is never let go to open by itself; ignored, it hides and comes back after `AFFORD_CUE.calmAgainMs`.
   */
  readonly calm?: boolean;
}

export interface CtaOut {
  readonly shown: boolean;
  /** Shown faint and not pressable this frame. */
  readonly ducked: boolean;
  /** The full bar must not open by itself (the button is the way). */
  readonly hold: boolean;
  /** It has just appeared (the sound), or nudges (a bounce and a note). */
  readonly appeared: boolean;
  readonly nudge: boolean;
  /** This appearance is a return (after a taken stage or a calm rest), not its first for this launcher. */
  readonly again?: boolean;
  /** Ignored too long: let go this frame. */
  readonly gone?: boolean;
}

export class CtaBrain {
  private _key = '';
  private _settle = 0;
  private _shownMs = 0;
  private _shown = false;
  private _tapped = '';
  private _seen = '';
  private readonly _gone = new Set<string>();

  /** The card was tapped: it goes, and holds nothing back from the opening it asked for. */
  tap(): void {
    this._tapped = this._key;
    this._shown = false;
  }

  step(f: CtaFacts): CtaOut {
    const key = f.id === null ? '' : `${f.round}:${f.id}`;
    if (key !== this._key) {
      // Right after a purchase the name and the catch have the screen: the next card waits longer.
      const bought = this._tapped !== '' && this._tapped === this._key;
      this._key = key;
      this._settle = bought ? -CTA.afterBuyMs : 0;
      this._shownMs = 0;
      this._shown = false;
    }
    const live = key !== '' && !this._gone.has(key) && this._tapped !== key;
    if (!live || f.hard) {
      // A taken stage starts the wait again (never shortening the longer wait after a purchase).
      if (f.hard) this._settle = Math.min(this._settle, 0);
      this._shown = false;
      return { shown: false, ducked: false, hold: live, appeared: false, nudge: false };
    }
    this._settle += f.dtMs;
    let appeared = false;
    let again = false;
    if (!this._shown && this._settle >= CTA.settleMs && !f.duck) {
      this._shown = true;
      appeared = true;
      again = this._seen === key;
      this._seen = key;
    }
    let nudge = false;
    if (this._shown && !f.duck) {
      const was = this._shownMs;
      this._shownMs += f.dtMs;
      nudge =
        !f.calm &&
        Math.floor(this._shownMs / CTA.nudgeEveryMs) > Math.floor(was / CTA.nudgeEveryMs);
      if (this._shownMs >= CTA.ignoreMs && f.calm) {
        // A calm offer rests and comes back later, still holding the bar from opening by itself.
        this._shown = false;
        this._shownMs = 0;
        this._settle = -AFFORD_CUE.calmAgainMs;
        return { shown: false, ducked: false, hold: true, appeared: false, nudge: false };
      }
      if (this._shownMs >= CTA.ignoreMs) {
        this._gone.add(key);
        this._shown = false;
        return {
          shown: false,
          ducked: false,
          hold: false,
          appeared: false,
          nudge: false,
          gone: true,
        };
      }
    }
    return {
      shown: this._shown,
      ducked: this._shown && f.duck,
      hold: true,
      appeared,
      nudge: nudge && !appeared,
      again,
    };
  }
}
